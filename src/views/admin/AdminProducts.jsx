import { useState, useRef, useEffect } from "react";
import axios from "axios";
import * as bootstrap from "bootstrap"; //引入 Bootstrap
import Pagination from "../../components/Pagination";
import ProductModal from "../../components/ProductModal";
// import { useDispatch } from "react-redux";
// import { createAsyncMessage } from "../../slice/messageSlice";
import useMessage from "../../hooks/useMessage";

// API 設定
const API_BASE = import.meta.env.VITE_API_BASE;
const API_PATH = import.meta.env.VITE_API_PATH;

//新增資料時的空資料
const INITIAL_TEMPLATE_DATA = {
  id: "",
  title: "",
  category: "",
  origin_price: "",
  price: "",
  unit: "",
  description: "",
  content: "",
  is_enabled: false,
  imageUrl: "",
  imagesUrl: [],
  size: "",
};

function AdminProducts() {
  const { showError, showSuccess } = useMessage();
  //========  產品管理API  ========
  //API 取得產品列表
  const getProducts = async (page = 1) => {
    try {
      const response = await axios.get(`${API_BASE}/api/${API_PATH}/admin/products?page=${page}`);
      setProduct(response.data.products);
      setPagination(response.data.pagination);
      showSuccess("產品取得成功");
    } catch (error) {
      // console.log(error.response.data.message);
      showError(error.response.data.message);
      // dispatch(createAsyncMessage(error.response.data));
    }
  };

  //====== 處理登入  API  ==============

  //表單 - 帳號密碼

  //確認登入狀態
  const [isAuth, setIsAuth] = useState(false);
  //產品清單列表
  const [product, setProduct] = useState([]);
  // useRef 建立對 DOM 元素的參照
  const productModalRef = useRef(null);
  //建立三種功能 Modal type
  const [modalType, setModalType] = useState(""); // "create", "edit", "delete"

  // 產品表單資料模板
  const [templateData, setTemplateData] = useState(INITIAL_TEMPLATE_DATA);

  //分頁
  const [pagination, setPagination] = useState({});

  // const dispatch = useDispatch();

  //登入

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
    // 綁定Modal
    productModalRef.current = new bootstrap.Modal("#productModal", { keyboard: false });

    const checkLogin = async () => {
      //確認token是否正確
      try {
        const response = await axios.post(`${API_BASE}/api/user/check`);
        setIsAuth(true);
        getProducts(); //確認正確後取得產品列表內容
      } catch (error) {
        console.log(error.response.data.message);
      }
    };
    checkLogin();
  }, []);

  //======= Modal 管理  ===============
  useEffect(() => {
    // Modal 關閉時移除焦點
    document.querySelector("#productModal").addEventListener("hide.bs.modal", () => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    });
  }, []);

  // 透過useRef控制 Modal
  const openModal = (type, product) => {
    //現有資料->寫入產品的資料
    setTemplateData({
      //不使用pre 避免新增欄位後導致資料異常。
      ...INITIAL_TEMPLATE_DATA,
      ...product,
    });
    setModalType(type);
    productModalRef.current.show();
  };

  const closeModal = () => {
    productModalRef.current.hide();
  };

  //a05tuggjj2@gmail.com
  //a05tuggjj2@gmail.com

  return (
    <>
      <div className="container">
        <h1 className="h1 text-center p-4">後臺管理頁面</h1>
        <hr />
        <div className="row p-3 g-5">
          <div className="col-12">
            <h2 className="h2 text-center">產品列表</h2>
            <div className="text-end mt-4">
              <button type="button" className="btn btn-primary mb-4" onClick={() => openModal("create", INITIAL_TEMPLATE_DATA)}>
                建立新的產品
              </button>
            </div>
            <table className="table">
              <thead>
                <tr className="table-primary text-center">
                  <th scope="col">產品分類</th>
                  <th scope="col">產品名稱</th>
                  <th scope="col">原價</th>
                  <th scope="col">售價</th>
                  <th scope="col">是否啟用</th>
                  <th scope="col">查看細節</th>
                </tr>
              </thead>
              <tbody>
                {product.map((item) => (
                  <tr key={item.id} className="text-center">
                    <td className="fw-bold">{item.category}</td>
                    <td className="fw-bold">{item.title}</td>
                    <td>{item.origin_price}</td>
                    <td>{item.price}</td>
                    <td className={`fw-bold ${item.is_enabled && "text-success"}`}>{item.is_enabled ? "啟用" : "未啟用"}</td>
                    <td>
                      <div className="btn-group" role="group" aria-label="Basic example">
                        <button type="button" className="btn btn-outline-primary me-2" onClick={() => openModal("edit", item)}>
                          編輯
                        </button>
                        <button type="button" className="btn btn-outline-danger" onClick={() => openModal("delete", item)}>
                          刪除
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <Pagination pagination={pagination} onChangePage={getProducts} />
      </div>
      <ProductModal modalType={modalType} templateData={templateData} closeModal={closeModal} getProducts={getProducts} />
    </>
  );
}

export default AdminProducts;
