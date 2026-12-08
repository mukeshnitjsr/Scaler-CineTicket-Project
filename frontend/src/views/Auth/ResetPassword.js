import { useEffect } from "react";
import { Button, Form, Input, message } from "antd";
import { useParams, useNavigate } from "react-router-dom";
import { resetPassword } from "../../services/authService";

function ResetPassword() {
  const { email } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("cineticket_token")) navigate("/");
  }, []);

  const handleSubmit = async (values) => {
    try {
      const response = await resetPassword(values, email);
      if (response.success) {
        message.success(response.message);
        navigate("/signin");
      } else {
        message.error(response.message);
      }
    } catch (err) {
      message.error("Reset failed. Please try again.");
    }
  };

  return (
    <main className="auth-page">
      <h1>Reset Password</h1>
      <section className="auth-form-container">
        <Form layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            label="OTP"
            name="otp"
            rules={[{ required: true, message: "OTP is required" }]}
          >
            <Input type="number" placeholder="Enter 6-digit OTP" />
          </Form.Item>

          <Form.Item
            label="New Password"
            name="password"
            rules={[{ required: true, message: "New password is required" }]}
          >
            <Input.Password placeholder="Enter new password" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" block htmlType="submit" size="large">
              Update Password
            </Button>
          </Form.Item>
        </Form>
      </section>
    </main>
  );
}

export default ResetPassword;
