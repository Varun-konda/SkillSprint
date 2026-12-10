
import { NavLink, useNavigate } from "react-router-dom";

function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("userProfile");

    navigate("/login", { replace: true });
  };

  return (
    <aside className="sidebar">
      <h2>SkillSprint</h2>

      <nav>
        <ul>
          <li><NavLink to="/">Dashboard</NavLink></li>
          <li><NavLink to="/quiz">Practice Quiz</NavLink></li>
          <li><NavLink to="/flashcards">Flashcards</NavLink></li>
          <li><NavLink to="/analytics">Analytics</NavLink></li>
          <li><NavLink to="/admin">Admin Panel</NavLink></li>
          <li><NavLink to="/profile">Profile</NavLink></li>
        </ul>
      </nav>

      <button className="logout-button" onClick={handleLogout}>
        Logout
      </button>
    </aside>
  );
}

export default Sidebar;
