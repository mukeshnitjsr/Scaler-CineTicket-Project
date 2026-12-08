import { useEffect } from "react";
import { Button, Form, Input, message } from "antd";
import { Link, useNavigate } from "react-router-dom";
import { requestOtp } from "../../services/authService";

function ForgotPassword() {
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("cineticket_token")) navigate("/");
  }, []);

  const handleSubmit = async (values) => {
    try {
      const response = await requestOtp(values);
      if (response.success) {
        message.success(response.message);
        navigate(`/reset-password/${encodeURIComponent(values.email)}`);
      } else {
        message.error(response.message);
      }
    } catch (err) {
      message.error("Something went wrong.");
    }
  };

  return (
    <main className="auth-page">
      <h1>Forgot Password</h1>
      <section className="auth-form-container">
        <Form layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            label="Email Address"
            name="email"
            rules={[{ required: true, message: "Email is required" }]}
          >
            <Input type="email" placeholder="Enter your registered email" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" block htmlType="submit" size="large">
              Send OTP
            </Button>
          </Form.Item>
        </Form>

        <div className="auth-links">
          <p>Remember your password? <Link to="/signin">Sign In</Link></p>
        </div>
      </section>
    </main>
  );
}

export default ForgotPassword;
