import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Provider } from "react-redux";
import appStore from "./store/appStore";

import AuthGuard from "./components/AuthGuard";
import SignIn from "./views/Auth/SignIn";
import SignUp from "./views/Auth/SignUp";
import ForgotPassword from "./views/Auth/ForgotPassword";
import ResetPassword from "./views/Auth/ResetPassword";
import Dashboard from "./views/Dashboard";
import FilmDetails from "./views/Movies/FilmDetails";
import SeatSelection from "./views/Movies/SeatSelection";
import AdminPanel from "./views/Dashboard/AdminPanel";
import VendorPanel from "./views/Dashboard/VendorPanel";
import MyBookings from "./views/UserProfile/MyBookings";

function App() {
  return (
    <Provider store={appStore}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AuthGuard><Dashboard /></AuthGuard>} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:email" element={<ResetPassword />} />
          <Route path="/admin" element={<AuthGuard allowedRoles={["admin"]}><AdminPanel /></AuthGuard>} />
          <Route path="/vendor" element={<AuthGuard allowedRoles={["vendor"]}><VendorPanel /></AuthGuard>} />
          <Route path="/my-bookings" element={<AuthGuard><MyBookings /></AuthGuard>} />
          <Route path="/film/:id" element={<AuthGuard><FilmDetails /></AuthGuard>} />
          <Route path="/select-seats/:id" element={<AuthGuard><SeatSelection /></AuthGuard>} />
        </Routes>
      </BrowserRouter>
    </Provider>
  );
}

export default App;
