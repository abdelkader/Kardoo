//go:build !linux

package main

import "github.com/wailsapp/wails/v2/pkg/runtime"

func (a *App) openFileDialog(o runtime.OpenDialogOptions) (string, error) {
	return runtime.OpenFileDialog(a.ctx, o)
}

func (a *App) openMultipleFilesDialog(o runtime.OpenDialogOptions) ([]string, error) {
	return runtime.OpenMultipleFilesDialog(a.ctx, o)
}

func (a *App) openDirectoryDialog(o runtime.OpenDialogOptions) (string, error) {
	return runtime.OpenDirectoryDialog(a.ctx, o)
}

func (a *App) saveFileDialog(o runtime.SaveDialogOptions) (string, error) {
	return runtime.SaveFileDialog(a.ctx, o)
}
