#!/bin/bash

# Script para abrir la Landing Page de Native Wrappers
# Uso: ./open-landing.sh

LANDING_PAGE="/home/franciscojose/Documents/wrappers/index.html"

echo "🚀 Abriendo Native Wrappers Landing Page..."
echo "📁 Archivo: $LANDING_PAGE"
echo ""

# Detectar el navegador disponible y abrir
if command -v google-chrome &> /dev/null; then
    google-chrome "$LANDING_PAGE" &
    echo "✅ Abierto en Google Chrome"
elif command -v chromium &> /dev/null; then
    chromium "$LANDING_PAGE" &
    echo "✅ Abierto en Chromium"
elif command -v firefox &> /dev/null; then
    firefox "$LANDING_PAGE" &
    echo "✅ Abierto en Firefox"
elif command -v xdg-open &> /dev/null; then
    xdg-open "$LANDING_PAGE" &
    echo "✅ Abierto con navegador predeterminado"
else
    echo "❌ No se encontró ningún navegador instalado"
    echo "💡 Abre manualmente: $LANDING_PAGE"
    exit 1
fi

echo ""
echo "🎯 Prueba la demo interactiva de Smart-LocalStorage!"
echo "📖 Lee el walkthrough.md para instrucciones de prueba"
