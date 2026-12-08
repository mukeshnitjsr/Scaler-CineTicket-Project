import { Button, Form, Input, message } from "antd";
import { Link, useNavigate } from "react-router-dom";
import { signIn } from "../../services/authService";

function SignIn() {
  const navigate = useNavigate();

  const handleSubmit = async (values) => {
    try {
      const response = await signIn(values);
      if (response.success) {
        message.success(response.message);
        localStorage.setItem("cineticket_token", response.data);
        navigate("/");
      } else {
        message.error(response.message);
      }
    } catch (err) {
      message.error("Unable to sign in. Please try again.");
    }
  };

  return (
    <main className="auth-page">
      <h1>Sign In to CineTicket</h1>
      <section className="auth-form-container">
        <Form layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Email is required" },
              { type: "email", message: "Enter a valid email" },
            ]}
          >
            <Input type="email" placeholder="you@example.com" />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: "Password is required" }]}
          >
            <Input.Password placeholder="Enter your password" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" block htmlType="submit" size="large">
              Sign In
            </Button>
          </Form.Item>
        </Form>

        <div className="auth-links">
          <p>New here? <Link to="/signup">Create an account</Link></p>
          <p>Forgot password? <Link to="/forgot-password">Reset it</Link></p>
        </div>
      </section>
    </main>
  );
}

export default SignIn;
