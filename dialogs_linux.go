//go:build linux

package main

import (
	"net/url"
	"strings"

	"github.com/rymdport/portal/filechooser"
	"github.com/wailsapp/wails/v2/pkg/runtime"
)

// Convertit les filtres Wails ("*.jpg;*.png") en filtres du portail.
// Les globs du portail sont sensibles à la casse : on ajoute aussi *.JPG.
func toFilters(filters []runtime.FileFilter) []*filechooser.Filter {
	var out []*filechooser.Filter
	for _, f := range filters {
		var rules []filechooser.Rule
		for _, p := range strings.Split(f.Pattern, ";") {
			p = strings.TrimSpace(p)
			if p == "" {
				continue
			}
			rules = append(rules,
				filechooser.Rule{Type: filechooser.GlobPattern, Pattern: p},
				filechooser.Rule{Type: filechooser.GlobPattern, Pattern: strings.ToUpper(p)},
			)
		}
		out = append(out, &filechooser.Filter{Name: f.DisplayName, Rules: rules})
	}
	return out
}

// Le portail renvoie des URI (file:///...), on veut des chemins.
func uriToPath(s string) string {
	u, err := url.Parse(s)
	if err != nil || u.Scheme != "file" {
		return s
	}
	return u.Path
}

func portalOpen(title string, filters []runtime.FileFilter, multiple, directory bool) ([]string, error) {
	opts := &filechooser.OpenFileOptions{Multiple: multiple, Directory: directory}
	if !directory {
		opts.Filters = toFilters(filters)
	}
	uris, err := filechooser.OpenFile("", title, opts)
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
	paths, err := portalOpen(o.Title, o.Filters, false, false)
	if err != nil || len(paths) == 0 {
		return "", err
	}
	return paths[0], nil
}

func (a *App) openMultipleFilesDialog(o runtime.OpenDialogOptions) ([]string, error) {
	return portalOpen(o.Title, o.Filters, true, false)
}

func (a *App) openDirectoryDialog(o runtime.OpenDialogOptions) (string, error) {
	paths, err := portalOpen(o.Title, nil, false, true)
	if err != nil || len(paths) == 0 {
		return "", err
	}
	return paths[0], nil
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
