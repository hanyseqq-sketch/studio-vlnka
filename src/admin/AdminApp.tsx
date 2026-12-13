import { Route, Routes } from "react-router-dom";
import { AdminAuthProvider } from "./AdminAuth";
import AdminLayout from "./AdminLayout";
import AdminLogin from "./AdminLogin";
import Dashboard from "./Dashboard";
import Reservations from "./Reservations";
import RoomsAdmin from "./RoomsAdmin";
import AvailabilityAdmin from "./AvailabilityAdmin";
import ContentAdmin from "./ContentAdmin";
import ReviewsAdmin from "./ReviewsAdmin";
import MessagesAdmin from "./MessagesAdmin";
import SettingsAdmin from "./SettingsAdmin";
import UsersAdmin from "./UsersAdmin";

export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="login" element={<AdminLogin />} />
        <Route element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="reservations" element={<Reservations />} />
          <Route path="rooms" element={<RoomsAdmin />} />
          <Route path="availability" element={<AvailabilityAdmin />} />
          <Route path="content" element={<ContentAdmin />} />
          <Route path="reviews" element={<ReviewsAdmin />} />
          <Route path="messages" element={<MessagesAdmin />} />
          <Route path="settings" element={<SettingsAdmin />} />
          <Route path="users" element={<UsersAdmin />} />
        </Route>
      </Routes>
    </AdminAuthProvider>
  );
}
