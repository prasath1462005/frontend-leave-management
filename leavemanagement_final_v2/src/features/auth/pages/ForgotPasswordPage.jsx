import loginSideImage from "../../../assets/istockphoto-846288120-612x612.jpg";
import ForgotPasswordRequestForm from "../components/ForgotPasswordRequestForm";

function ForgotPasswordPage() {
  return (
    <div className="login-screen">
      <div className="animated-bg">
        <div className="circle circle-1" />
        <div className="circle circle-2" />
        <div className="circle circle-3" />
      </div>

      <div className="page-header">
        <h1>TimeAway</h1>
        <h2>Forgot Password</h2>
      </div>

      <div className="login-box">
        <div className="login-wrapper">
          <div className="left-panel">
            <img src={loginSideImage} alt="Office team workspace" className="building-img" />
            <div className="features-overlay">
              <h3>Need help signing in?</h3>
              <p>Enter your email and continue with OTP verification.</p>
            </div>
          </div>

          <div className="right-panel">
            <div className="form-container">
              <ForgotPasswordRequestForm />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
