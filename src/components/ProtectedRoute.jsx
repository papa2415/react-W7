import axios from "axios";
import { useEffect, useState } from "react";
import { RotatingLines } from "react-loader-spinner";
import { Navigate } from "react-router";
import useMessage from "../hooks/useMessage";

// API 設定
const API_BASE = import.meta.env.VITE_API_BASE;
const API_PATH = import.meta.env.VITE_API_PATH;

function ProtectedRoute({ children }) {
  //確認登入狀態
  const [isAuth, setIsAuth] = useState(false);
  const [loading, setLoading] = useState(true);
  const { showError, showSuccess } = useMessage();

  //確認登入
  useEffect(() => {
    //先取得token
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("hexToken="))
      ?.split("=")[1];
    if (token) {
      axios.defaults.headers.common["Authorization"] = token;
      //如果成功取到資訊 則加入axios 的 token
    }
    const checkLogin = async () => {
      //確認token是否正確
      try {
        const response = await axios.post(`${API_BASE}/api/user/check`);
        setIsAuth(true);
      } catch (error) {
        // console.log(error.response.data.message);
        showError(error.response.data.message);
      } finally {
        setLoading(false);
      }
    };
    checkLogin();
  }, []);
  // 打 API 的時候 顯示loading
  if (loading)
    return (
      <div className="container">
        <div className="d-flex align-items-center justify-content-center  vh-100">
          <RotatingLines />
        </div>
      </div>
    );

  // 如果驗證失敗的時候 跳回登入頁
  if (!isAuth) {
    return <Navigate to="/login" />;
  }

  showSuccess("登入成功");
  return children;
}
export default ProtectedRoute;
