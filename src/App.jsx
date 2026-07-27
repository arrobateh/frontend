import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeProvider";
import FontSizeProvider from "./contexts/FontSizeContext/FontSizeProvider";
import AuthProvider from "./contexts/AuthContext";
import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <FontSizeProvider>
          <AuthProvider>
              <AppRoutes />
          </AuthProvider>
        </FontSizeProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;


