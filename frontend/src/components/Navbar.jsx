
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Search,
    Plus,
    LogOut,
    User,
    House,
    X
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const API_ORIGIN = (
    import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const Navbar = ({ onSearch = () => {} }) => {
    const { user, logout } = useAuth();

    const [search, setSearch] = useState("");

    const navigate = useNavigate();

    const handleSearch = (e) => {
        e.preventDefault();

        const keyword = search.trim();

        if (keyword) {
            navigate("/");
            onSearch(keyword);
        }
    };

    const clearSearch = () => {
        setSearch("");
        onSearch("");
    };

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const profileImage = user?.profileImage
        ? user.profileImage.startsWith("http")
            ? user.profileImage
            : `${API_ORIGIN}${user.profileImage}`
        : "";

    return (
        <nav className="navbar">

            <Link to="/" className="logo">
                <span className="logo-icon">P</span>
                <span>PinSpace</span>
            </Link>

            <div className="nav-links">
                <Link to="/" className="nav-item">
                    <House size={18} />
                    <span>Home</span>
                </Link>

                <Link to="/create" className="nav-item">
                    <Plus size={19} />
                    <span>Create</span>
                </Link>
            </div>

            <form className="search-box" onSubmit={handleSearch}>
                <Search size={20} className="search-icon" />

                <input
                    type="text"
                    placeholder="Search for ideas, inspiration..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    aria-label="Search pins"
                />

                {search && (
                    <button
                        type="button"
                        className="search-clear"
                        onClick={clearSearch}
                        aria-label="Clear search"
                    >
                        <X size={17} />
                    </button>
                )}

                <button
                    type="submit"
                    className="search-submit"
                    aria-label="Submit search"
                >
                    Search
                </button>
            </form>

            <div className="nav-actions">

                <Link to="/profile" className="profile-link">

                    <span className="nav-avatar">
                        {profileImage ? (
                            <img
                                src={profileImage}
                                alt="Profile"
                            />
                        ) : (
                            user?.username?.charAt(0).toUpperCase() || (
                                <User size={17} />
                            )
                        )}
                    </span>

                    <span className="nav-username">
                        {user?.username || "Profile"}
                    </span>
                </Link>

                <button
                    onClick={handleLogout}
                    className="logout-btn"
                    title="Logout"
                >
                    <LogOut size={17} />
                    <span>Logout</span>
                </button>

            </div>
        </nav>
    );
};

export default Navbar;
