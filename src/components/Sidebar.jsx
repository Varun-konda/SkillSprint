
import { NavLink } from "react-router-dom";

function Sidebar() {
  return (
    <aside className="sidebar">
      <h2>SkillSprint</h2>

      <nav>
        <ul>
          <li>
            <NavLink to="/">Dashboard</NavLink>
          </li>

          <li>
            <NavLink to="/quiz">Practice Quiz</NavLink>
          </li>

          <li>
            <NavLink to="/flashcards">Flashcards</NavLink>
          </li>

          <li>
            <NavLink to="/analytics">Analytics</NavLink>
          </li>

          <li>
            <NavLink to="/admin">Admin Panel</NavLink>
            </li>

          <li>
            <NavLink to="/profile">Profile</NavLink>
          </li>
        </ul>
      </nav>
    </aside>
  );
}

export default Sidebar;
