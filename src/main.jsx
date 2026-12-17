import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import App from './App.jsx';

const theme = createTheme({
  palette: {
    primary: { main: '#d81b60' },
    background: { default: '#f5f5f5' }
  },
  shape: { borderRadius: 8 },
  components: {
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          '&.Mui-error': { backgroundColor: '#fdecea' },
          '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderWidth: 2 }
        }
      }
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: { '&.Mui-error': { fontWeight: 500 } }
      }
    }
  }
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <App />
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
);