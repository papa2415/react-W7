import { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { createAsyncMessage } from "../slice/messageSlice";
const API_BASE = import.meta.env.VITE_API_BASE;
const API_PATH = import.meta.env.VITE_API_PATH;

function ProductModal({ modalType, templateData, closeModal, getProducts }) {
  // 處理Modal編輯內容。

  const [templateModalData, setTemplateModalData] = useState(templateData);
  const dispatch = useDispatch();

  //當點擊新的產品改變templateData後 需要重新設定Modal暫存值。
  useEffect(() => {
    setTemplateModalData(templateData);
  }, [templateData]);

  const handleModalInputChange = (e) => {
    const { name, value, checked, type } = e.target;
    setTemplateModalData((data) => ({
      ...data,
      [name]: type == "checkbox" ? checked : value,
    }));
  };
  // 新增、編輯產品
  const updateProduct = async (id) => {
    let url = `${API_BASE}/api/${API_PATH}/admin/product`;
    let method = "post";

    if (modalType === "edit") {
      url = `${API_BASE}/api/${API_PATH}/admin/product/${id}`;
      method = "put";
    }
    const productData = {
      //資料轉型、防呆
      data: {
        ...templateModalData,
        origin_price: Number(templateModalData.origin_price),
        price: Number(templateModalData.price),
        is_enabled: templateModalData.is_enabled ? 1 : 0,
        imagesUrl: [...templateModalData.imagesUrl.filter((url) => url !== "")],
      },
    };
    try {
      const response = await axios[method](url, productData);
      dispatch(createAsyncMessage(response.data));
      getProducts();
      closeModal();
      // console.log(response.data);
    } catch (error) {
      console.log(error.response.data.message);
    }
  };

  // 刪除產品
  const deleteProduct = async (id) => {
    try {
      const response = await axios.delete(`${API_BASE}/api/${API_PATH}/admin/product/${id}`);
      getProducts();
      closeModal();
    } catch (error) {
      console.log(error.response.data.message);
    }
  };
  const uploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      return; //空檔案防呆
    }
    try {
      const formData = new FormData();
      formData.append("file-to-upload", file);
      const response = await axios.post(`${API_BASE}/api/${API_PATH}/admin/upload`, formData);

      setTemplateModalData((pre) => ({
        ...pre,
        imageUrl: response.data.imageUrl,
      }));
    } catch (error) {
      console.log(error.response);
    }
  };

  //處理Modal編輯圖片的內容 (陣列和物件結構需要另外處理)
  const handleImagesChange = (index, value) => {
    setTemplateModalData((pre) => {
      const newImage = [...pre.imagesUrl]; //先存放完整的圖片路徑
      newImage[index] = value; //修改希望編輯的圖片
      //如果輸入值不為空，且編輯的圖片為最後一筆，且圖片數量尚低於5時
      if (value !== "" && index === newImage.length - 1 && newImage.length < 5) {
        newImage.push("");
      }
      //如果輸入值為空，且編輯的圖片不是第一筆，且最後一筆是空時
      if (value === "" && newImage.length > 1 && newImage[newImage.length - 1] === "") {
        newImage.pop("");
      }
      return {
        ...pre,
        imagesUrl: newImage,
      };
    });
  };

  const handleAddImage = () => {
    setTemplateModalData((pre) => {
      const newImage = [...pre.imagesUrl]; //先存放完整的圖片路徑
      newImage.push("");
      return {
        ...pre,
        imagesUrl: newImage,
      };
    });
  };
  const handleRemoveImage = () => {
    setTemplateModalData((pre) => {
      const newImage = [...pre.imagesUrl]; //先存放完整的圖片路徑
      newImage.pop();
      return {
        ...pre,
        imagesUrl: newImage,
      };
    });
  };
  return (
    <>
      {/* 模板 Modal  */}
      <div id="productModal" className="modal fade" tabIndex="-1" aria-labelledby="productModalLabel" aria-hidden="true">
        <div className="modal-dialog modal-xl">
          <div className="modal-content border-0">
            <div className={`modal-header bg-${modalType === "delete" ? "danger text-white" : "info"}`}>
              <h5 id="productModalLabel" className="modal-title">
                {modalType === "delete" ? "刪除產品" : modalType === "edit" ? "編輯產品" : "新增產品"}
              </h5>
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close" onClick={() => closeModal()}></button>
            </div>
            <div className="modal-body">
              <div className="row">
                {modalType === "delete" ? (
                  <>
                    <h2 className="h2 text-center text-danger">確定刪除{templateModalData.title}?</h2>
                  </>
                ) : (
                  <>
                    <div className="col-sm-4">
                      <div className="mb-2">
                        <div className="mb-3">
                          <label htmlFor="fileUpload" className="form-label">
                            上傳圖片
                          </label>
                          <input type="file" name="fileUpload" id="fileUpload" className="form-control" accept=".jpg,.jpeg,.png" onChange={(e) => uploadImage(e)} />
                        </div>
                        <div className="mb-3">
                          <label htmlFor="imageUrl" className="form-label">
                            輸入圖片網址(主圖)
                          </label>
                          <input type="text" id="imageUrl" name="imageUrl" className="form-control" placeholder="請輸入圖片連結" value={templateModalData.imageUrl} onChange={(e) => handleModalInputChange(e)} />
                        </div>
                        {templateModalData.imageUrl && <img className="img-fluid" src={templateModalData.imageUrl} alt="主圖" />}
                      </div>
                      <div>
                        {templateModalData.imagesUrl.map((url, index) => (
                          <div key={index}>
                            <label htmlFor="imageUrl" className="form-label">
                              輸入圖片網址{index + 1}
                            </label>
                            <input type="text" className="form-control" value={url} onChange={(e) => handleImagesChange(index, e.target.value)} placeholder={`圖片網址${index + 1}`} />
                            {url && <img className="img-fluid" src={url} alt={`副圖${index + 1}`} />}
                          </div>
                        ))}

                        <button className="btn btn-outline-primary btn-sm d-block w-100" onClick={() => handleAddImage()}>
                          新增圖片
                        </button>
                      </div>
                      <div>
                        <button className="btn btn-outline-danger btn-sm d-block w-100" onClick={() => handleRemoveImage()}>
                          刪除圖片
                        </button>
                      </div>
                    </div>
                    <div className="col-sm-8">
                      <div className="mb-3">
                        <label htmlFor="title" className="form-label">
                          標題
                        </label>
                        <input name="title" id="title" type="text" className="form-control" placeholder="請輸入標題" value={templateModalData.title} onChange={(e) => handleModalInputChange(e)} />
                      </div>

                      <div className="row">
                        <div className="mb-3 col-md-6">
                          <label htmlFor="category" className="form-label">
                            分類
                          </label>
                          <input name="category" id="category" type="text" className="form-control" placeholder="請輸入分類" value={templateModalData.category} onChange={(e) => handleModalInputChange(e)} />
                        </div>
                        <div className="mb-3 col-md-6">
                          <label htmlFor="unit" className="form-label">
                            單位
                          </label>
                          <input name="unit" id="unit" type="text" className="form-control" placeholder="請輸入單位" value={templateModalData.unit} onChange={(e) => handleModalInputChange(e)} />
                        </div>
                      </div>

                      <div className="row">
                        <div className="mb-3 col-md-6">
                          <label htmlFor="origin_price" className="form-label">
                            原價
                          </label>
                          <input name="origin_price" id="origin_price" type="number" min="0" className="form-control" placeholder="請輸入原價" value={templateModalData.origin_price} onChange={(e) => handleModalInputChange(e)} />
                        </div>
                        <div className="mb-3 col-md-6">
                          <label htmlFor="price" className="form-label">
                            售價
                          </label>
                          <input name="price" id="price" type="number" min="0" className="form-control" placeholder="請輸入售價" value={templateModalData.price} onChange={(e) => handleModalInputChange(e)} />
                        </div>
                      </div>
                      <hr />

                      <div className="mb-3">
                        <label htmlFor="description" className="form-label">
                          產品描述
                        </label>
                        <textarea name="description" id="description" className="form-control" placeholder="請輸入產品描述" value={templateModalData.description} onChange={(e) => handleModalInputChange(e)}></textarea>
                      </div>
                      <div className="mb-3">
                        <label htmlFor="content" className="form-label">
                          說明內容
                        </label>
                        <textarea name="content" id="content" className="form-control" placeholder="請輸入說明內容" value={templateModalData.content} onChange={(e) => handleModalInputChange(e)}></textarea>
                      </div>
                      <div className="mb-3">
                        <div className="form-check">
                          <input name="is_enabled" id="is_enabled" className="form-check-input" type="checkbox" checked={templateModalData.is_enabled} onChange={(e) => handleModalInputChange(e)} />
                          <label className="form-check-label" htmlFor="is_enabled">
                            是否啟用
                          </label>
                        </div>
                      </div>
                      <div className="mb-3">
                        <label className="form-check-label" htmlFor="size">
                          尺寸
                        </label>
                        <select id="size" name="size" className="form-select" aria-label="Default select example" value={templateModalData.size} onChange={(e) => handleModalInputChange(e)}>
                          <option value="">請選擇</option>
                          <option value="lg">大盆</option>
                          <option value="md">中盆</option>
                          <option value="sm">小盆</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="modal-footer">
              {modalType === "delete" ? (
                <>
                  <button type="button" className="btn btn-outline-secondary" data-bs-dismiss="modal" onClick={() => closeModal()}>
                    取消
                  </button>
                  <button type="button" className="btn btn-danger" onClick={() => deleteProduct(templateModalData.id)}>
                    刪除
                  </button>
                </>
              ) : (
                <>
                  <button type="button" className="btn btn-outline-secondary" data-bs-dismiss="modal" onClick={() => closeModal()}>
                    取消
                  </button>
                  <button type="button" className="btn btn-primary" onClick={() => updateProduct(templateModalData.id)}>
                    確認
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
export default ProductModal;
