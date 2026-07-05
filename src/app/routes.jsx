import { createBrowserRouter, redirect } from "react-router";
import AdminLayout from "../layouts/AdminLayout";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Products from "../pages/Products";
import Categories from "../pages/Categories";
import SubCategories from "../pages/SubCategories";
import Profile from "../pages/Profile";
export const router = createBrowserRouter([{
  path: "/",
  loader: () => redirect("/login")
}, {
  path: "/login",
  Component: Login
}, {
  path: "/dashboard",
  Component: AdminLayout,
  children: [{
    index: true,
    Component: Dashboard
  }, {
    path: "products",
    Component: Products
  }, {
    path: "categories",
    Component: Categories
  }, {
    path: "subcategories",
    Component: SubCategories
  }, {
    path: "profile",
    Component: Profile
  }]
}]);
