# syntax=docker/dockerfile:1

FROM node:22-alpine AS web
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM golang:1.22-alpine AS gobuild
WORKDIR /src
COPY expense-api/go.mod ./
RUN go mod download
COPY expense-api/ ./
RUN CGO_ENABLED=0 go build -ldflags="-s -w" -o /server ./cmd/server

FROM alpine:3.20
RUN apk add --no-cache ca-certificates tzdata
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080
COPY --from=gobuild /server ./server
COPY --from=web /app/dist ./dist
EXPOSE 8080
CMD ["./server"]
