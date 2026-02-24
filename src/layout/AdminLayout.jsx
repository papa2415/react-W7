import { NavLink, Outlet } from "react-router";

function AdminLayout() {
  return (
    <>
      <header className="container">
        <ul className="nav">
          <li className="nav-item">
            <NavLink className="nav-link" to="/admin/products">
              後台-產品列表
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink className="nav-link" to="/admin/orders">
              後台-訂單管理
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink className="nav-link" to="/">
              前台首頁
            </NavLink>
          </li>
        </ul>
      </header>
      <main>
        <Outlet />
      </main>
      <footer></footer>
    </>
  );
}

export default AdminLayout;
