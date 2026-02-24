import { createHashRouter, RouterProvider } from "react-router";
import routes from "./router";
import MessageToaste from "./components/MessageToast";

const router = createHashRouter(routes);

function App() {
  return (
    <>
      {/* 加入到根元件，讓所有頁面都可以接收到通知*/}
      <MessageToaste />
      <RouterProvider router={router} />
    </>
  );
}

export default App;
