import loginSideImage from "../../../assets/istockphoto-846288120-612x612.jpg";
import OtpResetPasswordForm from "../components/OtpResetPasswordForm";

function ResetPasswordPage() {
  return (
    <div className="login-screen">
      <div className="animated-bg">
        <div className="circle circle-1" />
        <div className="circle circle-2" />
        <div className="circle circle-3" />
      </div>

      <div className="page-header">
        <h1>TimeAway</h1>
        <h2>Reset Your Password</h2>
      </div>

      <div className="login-box">
        <div className="login-wrapper">
          <div className="left-panel">
            <img src={loginSideImage} alt="Office team workspace" className="building-img" />
            <div className="features-overlay">
              <h3>Almost done</h3>
              <p>Enter the OTP and choose your new password.</p>
            </div>
          </div>

          <div className="right-panel">
            <div className="form-container">
              <OtpResetPasswordForm />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
