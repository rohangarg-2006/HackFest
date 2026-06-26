import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useContext } from "react";
import Home from "./component/Home";
import Drafts from "./component/drafts";
import Inbox from "./component/inbox";
import LoginForm from "./component/login";
import Navbar from "./component/Navbar";
import Personal from "./component/personal";
import Prof from "./component/Proffessional";
import Sent from "./component/sent";
import SignupForm from "./component/signuppage";
import Spam from "./component/spam";
import Starred from "./component/starred";
import { Mycontext, Userdetail } from "./context/context";

function ProtectedRoute({ children }) {
  const { user } = useContext(Mycontext);
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function MailLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <div className="flex h-[calc(100vh-132px)]">
        <Home isOpen />
        {children}
      </div>
    </div>
  );
}

function App() {
  return (
    <Userdetail>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MailLayout>
                  <Inbox />
                </MailLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/spam"
            element={
              <ProtectedRoute>
                <MailLayout>
                  <Spam />
                </MailLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/prof"
            element={
              <ProtectedRoute>
                <MailLayout>
                  <Prof />
                </MailLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/personal"
            element={
              <ProtectedRoute>
                <MailLayout>
                  <Personal />
                </MailLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/sent"
            element={
              <ProtectedRoute>
                <MailLayout>
                  <Sent />
                </MailLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/drafts"
            element={
              <ProtectedRoute>
                <MailLayout>
                  <Drafts />
                </MailLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/starred"
            element={
              <ProtectedRoute>
                <MailLayout>
                  <Starred />
                </MailLayout>
              </ProtectedRoute>
            }
          />
          <Route path="/signup" element={<SignupForm />} />
          <Route path="/login" element={<LoginForm />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </Userdetail>
  );
}

export default App;
