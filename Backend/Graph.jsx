import React from 'react';
import { View, StyleSheet, Text, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';

export default function Graph({ route }) {
  const { equation } = route.params;

  // Format equation into proper LaTeX for Desmos
  const formatEquationForDesmos = (eq) => {
    return eq
      .trim()
      .replace(/\s+/g, '')
      .replace(/\*\*/g, '^')
      .replace(/\^/g, '^')
      .replace(/([0-9a-zA-Z])\(/g, '$1*(')
      .replace(/\)([0-9a-zA-Z])/g, ')*$1')
      .replace(/([a-zA-Z])([a-zA-Z])/g, '$1*$2')
      .replace(/sin/g, '\\sin')
      .replace(/cos/g, '\\cos')
      .replace(/tan/g, '\\tan')
      .replace(/csc/g, '\\csc')
      .replace(/sec/g, '\\sec')
      .replace(/cot/g, '\\cot')
      .replace(/ln/g, '\\ln')
      .replace(/log/g, '\\log');
  };

  const formattedEquation = formatEquationForDesmos(equation);

  // HTML content for Desmos WebView
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Function Graph</title>
        <style>
          html, body {
            margin: 0;
            padding: 0;
            height: 100%;
            font-family: Arial, sans-serif;
          }
          #calculator {
            width: 100%;
            height: calc(100vh - 60px);
          }
          .header {
            background-color: #f0f0f0;
            padding: 10px;
            text-align: center;
            font-size: 16px;
            font-weight: bold;
            border-bottom: 1px solid #ccc;
          }
          .loading {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 18px;
            color: #666;
          }
          .error {
            color: #f44336;
            background-color: #ffebee;
            padding: 20px;
            margin: 20px;
            border-radius: 8px;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="header">Function: y = ${formattedEquation}</div>
        <div id="loading" class="loading">Loading graph...</div>
        <div id="calculator"></div>

        <script src="https://www.desmos.com/api/v1.7/calculator.js?apikey=dcb31709b452b1cf9dc26972add0fda6"></script>
        <script>
          function initializeGraph() {
            try {
              const elt = document.getElementById("calculator");
              const calculator = Desmos.GraphingCalculator(elt, {
                keypad: false,
                settingsMenu: false,
                expressionsTopbar: false,
                zoomButtons: true,
                expressionsCollapsed: true
              });

              document.getElementById("loading").style.display = "none";

              calculator.setExpression({
                id: 'main-function',
                latex: 'y=${formattedEquation}',
                color: '#2196F3',
                lineWidth: 2
              });

              calculator.setMathBounds({
                left: -10,
                right: 10,
                bottom: -10,
                top: 10
              });
            } catch (error) {
              console.error('Error initializing graph:', error);
              const loadingEl = document.getElementById("loading");
              if (loadingEl) {
                loadingEl.innerHTML = '<div class="error">Failed to load graph.<br><br>Error: ' + error.message + '<br><br>Please check your function syntax.<br><br>Examples: x^2, x^3-2x+1, \\sin(x), \\cos(x)</div>';
              }
            }
          }

          if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initializeGraph);
          } else {
            setTimeout(initializeGraph, 100);
          }
        </script>
      </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      <WebView
        originWhitelist={['*']}
        source={{ html: htmlContent }}
        javaScriptEnabled
        domStorageEnabled
        startInLoadingState
        allowsInlineMediaPlayback
        renderLoading={() => (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2196F3" />
            <Text style={styles.loadingText}>Loading graph...</Text>
          </View>
        )}
        onError={({ nativeEvent }) => {
          console.warn('WebView error: ', nativeEvent);
        }}
        onHttpError={({ nativeEvent }) => {
          console.warn('HTTP error: ', nativeEvent);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
});
