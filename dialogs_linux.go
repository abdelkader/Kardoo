//go:build linux

package main

import (
	"net/url"
	"strings"

	"github.com/rymdport/portal/filechooser"
	"github.com/wailsapp/wails/v2/pkg/runtime"
)

func toFilters(filters []runtime.FileFilter) []filechooser.Filter {
	var out []filechooser.Filter
	for _, f := range filters {
		var rules []filechooser.Rule
		for _, p := range strings.Split(f.Pattern, ";") {
			p = strings.TrimSpace(p)
			if p == "" {
				continue
			}
			// Les globs du portail sont sensibles à la casse : on ajoute *.VCF
			rules = append(rules,
				filechooser.Rule{Type: filechooser.GlobPattern, Pattern: p},
				filechooser.Rule{Type: filechooser.GlobPattern, Pattern: strings.ToUpper(p)},
			)
		}
		out = append(out, filechooser.Filter{Name: f.DisplayName, Rules: rules})
	}
	return out
}

func uriToPath(s string) string {
	u, err := url.Parse(s)
	if err != nil || u.Scheme != "file" {
		return s
	}
	return u.Path
}

func (a *App) openMultipleFilesDialog(o runtime.OpenDialogOptions) ([]string, error) {
	uris, err := filechooser.OpenFile("", o.Title, &filechooser.OpenFileOptions{
		Multiple: true,
		Filters:  toFilters(o.Filters),
	})
	if err != nil || len(uris) == 0 {
		return nil, err
	}
	paths := make([]string, 0, len(uris))
	for _, u := range uris {
		paths = append(paths, uriToPath(u))
	}
	return paths, nil
}

func (a *App) openFileDialog(o runtime.OpenDialogOptions) (string, error) {
	paths, err := a.openMultipleFilesDialog(o) // même chose, sans sélection multiple
	if err != nil || len(paths) == 0 {
		return "", err
	}
	return paths[0], nil
}

func (a *App) openDirectoryDialog(o runtime.OpenDialogOptions) (string, error) {
	uris, err := filechooser.OpenFile("", o.Title, &filechooser.OpenFileOptions{Directory: true})
	if err != nil || len(uris) == 0 {
		return "", err
	}
	return uriToPath(uris[0]), nil
}

func (a *App) saveFileDialog(o runtime.SaveDialogOptions) (string, error) {
	uris, err := filechooser.SaveFile("", o.Title, &filechooser.SaveFileOptions{
		CurrentName: o.DefaultFilename,
		Filters:     toFilters(o.Filters),
	})
	if err != nil || len(uris) == 0 {
		return "", err
	}
	return uriToPath(uris[0]), nil
}
