import { Button, Form, Input, Radio, message } from "antd";
import { Link, useNavigate } from "react-router-dom";
import { signUp } from "../../services/authService";

function SignUp() {
  const navigate = useNavigate();

  const handleSubmit = async (values) => {
    try {
      const response = await signUp(values);
      if (response.success) {
        message.success(response.message);
        navigate("/signin");
      } else {
        message.error(response.message);
      }
    } catch (err) {
      message.error("Registration failed. Please try again.");
    }
  };

  return (
    <main className="auth-page">
      <h1>Create Your CineTicket Account</h1>
      <section className="auth-form-container">
        <Form layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            label="Full Name"
            name="fullName"
            rules={[{ required: true, message: "Name is required" }]}
          >
            <Input placeholder="Enter your full name" />
          </Form.Item>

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
            <Input.Password placeholder="Create a strong password" />
          </Form.Item>

          <Form.Item
            label="Account Type"
            name="role"
            initialValue="customer"
            rules={[{ required: true, message: "Select account type" }]}
          >
            <Radio.Group>
              <Radio value="customer">Customer</Radio>
              <Radio value="vendor">Venue Partner</Radio>
            </Radio.Group>
          </Form.Item>

          <Form.Item>
            <Button type="primary" block htmlType="submit" size="large">
              Create Account
            </Button>
          </Form.Item>
        </Form>

        <div className="auth-links">
          <p>Already have an account? <Link to="/signin">Sign In</Link></p>
        </div>
      </section>
    </main>
  );
}

export default SignUp;
