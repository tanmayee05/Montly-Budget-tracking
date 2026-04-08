{{- define "expense-tracker.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "expense-tracker.fullname" -}}
{{- if .Values.fullnameOverride }}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- $name := default .Chart.Name .Values.nameOverride }}
{{- if contains $name .Release.Name }}
{{- .Release.Name | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- printf "%s-%s" .Release.Name $name | trunc 63 | trimSuffix "-" }}
{{- end }}
{{- end }}
{{- end }}

{{- define "expense-tracker.chart" -}}
{{- printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "expense-tracker.labels" -}}
helm.sh/chart: {{ include "expense-tracker.chart" . }}
{{ include "expense-tracker.selectorLabels" . }}
{{- if .Chart.AppVersion }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
{{- end }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end }}

{{- define "expense-tracker.selectorLabels" -}}
app.kubernetes.io/name: {{ include "expense-tracker.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end }}

{{- define "expense-tracker.appSelectorLabels" -}}
{{ include "expense-tracker.selectorLabels" . }}
app.kubernetes.io/component: app
{{- end }}

{{- define "expense-tracker.dbSecretName" -}}
{{- if .Values.secrets.existingSecret }}
{{- .Values.secrets.existingSecret }}
{{- else }}
{{- include "expense-tracker.fullname" . }}-db
{{- end }}
{{- end }}

{{- define "expense-tracker.serviceAccountName" -}}
{{- if .Values.serviceAccount.create }}
{{- default (include "expense-tracker.fullname" .) .Values.serviceAccount.name }}
{{- else }}
{{- default "default" .Values.serviceAccount.name }}
{{- end }}
{{- end }}

{{- define "expense-tracker.mariadbHost" -}}
{{- printf "%s-mariadb" (include "expense-tracker.fullname" .) }}
{{- end }}

{{- define "expense-tracker.dbPasswordSecretKey" -}}
{{- if .Values.secrets.existingSecret }}{{ .Values.secrets.existingSecretPasswordKey }}{{ else }}{{ .Values.secrets.passwordKey }}{{ end }}
{{- end }}

{{- define "expense-tracker.mariadbSelectorLabels" -}}
{{ include "expense-tracker.selectorLabels" . }}
app.kubernetes.io/component: mariadb
{{- end }}
