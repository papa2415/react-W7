import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./layout/AdminLayout";
import FrontendLayout from "./layout/FrontendLayout";
import AdminOrders from "./views/admin/AdminOrders";
import AdminProducts from "./views/admin/AdminProducts";
import Cart from "./views/front/Cart";
import Checkout from "./views/front/Checkout";
import Home from "./views/front/Home";
import Login from "./views/front/Login";
import NotFound from "./views/front/NotFound";
import Products from "./views/front/Products";
import SingleProduct from "./views/front/SingleProduct";

const routes = [
  {
    path: "/",
    element: <FrontendLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "products",
        element: <Products />,
      },
      {
        path: "products/:id",
        element: <SingleProduct />,
      },
      {
        path: "cart",
        element: <Cart />,
      },
      {
        path: "checkout",
        element: <Checkout />,
      },
      {
        path: "login",
        element: <Login />,
      },
    ],
  },
  {
    path: "/admin",
    element: (
      //引入路由守衛
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: "products",
        element: <AdminProducts />,
      },
      {
        path: "orders",
        element: <AdminOrders />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
];

export default routes;
