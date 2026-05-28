import { RouterProvider } from "react-router-dom";
import { AppRouter } from "./routes";
import { PageStateProvider } from "./context/PageStateContext";

function App() {
  return (
    <PageStateProvider>
      <RouterProvider router={AppRouter} />
    </PageStateProvider>
  );
}

export default App;
