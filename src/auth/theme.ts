import { createTheme } from "@mui/material/styles";

export const authTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#155e49",
    },
    secondary: {
      main: "#4f46e5",
    },
    background: {
      default: "#f8fafc",
      paper: "#ffffff",
    },
    error: {
      main: "#b42318",
    },
  },
  shape: {
    borderRadius: 8,
  },
  typography: {
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h4: {
      fontWeight: 700,
    },
    button: {
      fontWeight: 700,
      textTransform: "none",
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          minHeight: 48,
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          minHeight: 44,
          minWidth: 44,
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        fullWidth: true,
        margin: "none",
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          minWidth: 320,
        },
        ":focus-visible": {
          outline: "3px solid #4f46e5",
          outlineOffset: 2,
        },
      },
    },
  },
});
