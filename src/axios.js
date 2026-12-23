// import axios from "axios";
// import config from "./config";
// import { store } from "./ReduxManager/store";
// import Swal from "sweetalert2";
// import { logoutUser } from "./ReduxManager/action";

// const axiosInstance = axios.create({
//   baseURL: config.serverUrl,
//   headers: {
//     "Access-Control-Allow-Origin": "*",
//     "ngrok-skip-browser-warning": true,
//   },
// });

// // Request Interceptor
// axiosInstance.interceptors.request.use((config) => {
//   const token = store.getState().user.token;

//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }

//   return config;
// });

// // Expiry Handler
// axiosInstance.interceptors.response.use(
//   (res) => {
//     return res;
//   },
//   (error) => {
//     if (error.response?.status === 401 || error.response?.status === 403) {
//       Swal.fire({
//         title: "Session Expired",
//         icon: "warning",
//         text: "Your session has expired. Please login again",
//         allowOutsideClick: false,
//       }).then((result) => {
//         if (result.isConfirmed) {
//           store.dispatch(logoutUser());
//           window.location.href = "/login";
//         }
//       });
//     } else {
//       const errorMsg = error?.message || "An error occurred";
//       Swal.fire({
//         title: errorMsg,
//         icon: "error",
//         text: error?.response?.data?.message || "",
//       });
//     }

//     return Promise.reject(error);
//   },
// );

// export default axiosInstance;


import axios from "axios";
import config from "./config";
import { store } from "./ReduxManager/store";
import Swal from "sweetalert2";
import { logoutUser } from "./ReduxManager/action";

// Prevent multiple session expiry alerts
let isSessionAlertOpen = false;

const axiosInstance = axios.create({
  baseURL: config.serverUrl,
  headers: {
    "ngrok-skip-browser-warning": true,
  },
});

// Request Interceptor
axiosInstance.interceptors.request.use((config) => {
  const token = store.getState().user.token;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Response Interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },

  (error) => {
    const status = error.response?.status;
    const errorCode = error.response?.data?.error?.code;

    const errorMessage =
      error.response?.data?.error?.message ||
      error.response?.data?.message ||
      error.message ||
      "Something went wrong.";

    // Authentication Errors
    const authErrorCodes = [
      "AUTHENTICATION_REQUIRED",
      "ACCESS_TOKEN_EXPIRED",
      "ACCESS_TOKEN_INVALID",
    ];

    if (authErrorCodes.includes(errorCode)) {

      if (!isSessionAlertOpen) {
        isSessionAlertOpen = true;

        Swal.fire({
          title:
            errorCode === "ACCESS_TOKEN_EXPIRED"
              ? "Session Expired"
              : "Authentication Required",
          icon: "warning",
          text: errorMessage,
          allowOutsideClick: false,
          allowEscapeKey: false,
        }).then(() => {
          store.dispatch(logoutUser());
          // window.location.replace("/login");
        }).finally(() => {
          isSessionAlertOpen = false;
        });
      }

    } else {

      // General API Errors
      const title =
        errorCode === "INVALID_PASSWORD" ||
          errorCode === "INVALID_CREDENTIALS"
          ? "Login Failed"
          : errorCode === "ACCOUNT_BLOCKED"
            ? "Account Blocked"
            : status === 403
              ? "Access Denied"
              : "Request Failed";

      Swal.fire({
        title,
        icon: status >= 500 ? "error" : "warning",
        text: errorMessage,
      });
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
