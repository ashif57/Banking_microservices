{{/*
Full image reference: registry/repository:tag
*/}}
{{- define "banking.image" -}}
{{- printf "%s/%s:%s" .registry .repository .tag -}}
{{- end -}}

{{/*
Common labels
*/}}
{{- define "banking.labels" -}}
app.kubernetes.io/managed-by: Helm
app.kubernetes.io/part-of: banking-app
{{- end -}}
