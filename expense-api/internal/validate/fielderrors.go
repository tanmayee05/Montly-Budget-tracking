package validate

// FieldErrors matches the JSON shape `{ "fieldErrors": { "path": ["msg"] } }`.
type FieldErrors map[string][]string

func (f FieldErrors) Add(path, msg string) {
	f[path] = append(f[path], msg)
}

func (f FieldErrors) Empty() bool {
	return len(f) == 0
}
