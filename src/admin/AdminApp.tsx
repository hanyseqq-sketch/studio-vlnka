import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AdminAuthProvider, useAdminAuth } from "./AdminAuth";
import AdminLogin from "./AdminLogin";
import SalonAdmin from "./SalonAdmin";

function ProtectedAdmin(){const {user,loading}=useAdminAuth();const location=useLocation();if(loading)return <div className="container section"><div className="skeleton" style={{height:320}}/></div>;if(!user)return <Navigate to="/admin/login" replace state={{from:location.pathname}}/>;return <SalonAdmin/>}
export default function AdminApp(){return <AdminAuthProvider><Routes><Route path="login" element={<AdminLogin/>}/><Route path="*" element={<ProtectedAdmin/>}/></Routes></AdminAuthProvider>}
