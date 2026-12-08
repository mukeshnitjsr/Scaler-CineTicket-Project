import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { Layout, Menu, message } from "antd";
import { HomeOutlined, LogoutOutlined, UserOutlined, ProfileOutlined } from "@ant-design/icons";

import { fetchProfile } from "../services/authService";
import { setCurrentUser } from "../store/sessionSlice";
import { startLoading, stopLoading } from "../store/uiSlice";

const { Header, Content } = Layout;

function AuthGuard({ children, allowedRoles }) {
  const { currentUser } = useSelector((state) => state.session);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const loadUserProfile = async () => {
    try {
      dispatch(startLoading());
      const response = await fetchProfile();
      if (allowedRoles && !allowedRoles.includes(response.data.role)) {
        message.error("You do not have permission to view that page.");
        navigate("/");
        dispatch(stopLoading());
        return;
      }
      dispatch(setCurrentUser(response.data));
      dispatch(stopLoading());
    } catch (err) {
      dispatch(setCurrentUser(null));
      message.error("Session expired. Please sign in again.");
      navigate("/signin");
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("cineticket_token");
    if (token) {
      loadUserProfile();
    } else {
      navigate("/signin");
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("cineticket_token");
    navigate("/signin");
  };

  const handleProfileNav = () => {
    if (currentUser.role === "admin") navigate("/admin");
    else if (currentUser.role === "vendor") navigate("/vendor");
    else navigate("/my-bookings");
  };

  const menuItems = [
    { key: "home", label: "Home", icon: <HomeOutlined />, onClick: () => navigate("/") },
    {
      key: "account",
      label: currentUser?.fullName || "",
      icon: <UserOutlined />,
      children: [
        { key: "profile", label: "My Profile", icon: <ProfileOutlined />, onClick: handleProfileNav },
        { key: "logout", label: "Sign Out", icon: <LogoutOutlined />, onClick: handleLogout },
      ],
    },
  ];

  if (!currentUser) return null;

  return (
    <Layout>
      <Header style={{ position: "sticky", top: 0, zIndex: 10, width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h3 style={{ color: "#fff", margin: 0, cursor: "pointer" }} onClick={() => navigate("/")}>
          🎬 CineTicket
        </h3>
        <Menu theme="dark" mode="horizontal" items={menuItems} style={{ flex: 1, justifyContent: "flex-end" }} />
      </Header>
      <Content style={{ padding: 24, minHeight: "calc(100vh - 64px)", background: "#fff" }}>
        {children}
      </Content>
    </Layout>
  );
}

export default AuthGuard;
