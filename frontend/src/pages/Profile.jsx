
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Image,
    Bookmark,
    LayoutGrid,
    UserRound,
    Settings
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import PinGrid from "../components/PinGrid";
import api from "../services/api";

const API_ORIGIN = (
    import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const Profile = () => {
    const { user } = useAuth();

    const [myPins, setMyPins] = useState([]);
    const [savedPins, setSavedPins] = useState([]);
    const [activeTab, setActiveTab] = useState("created");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const profileImage = user?.profileImage
        ? user.profileImage.startsWith("http")
            ? user.profileImage
            : `${API_ORIGIN}${user.profileImage}`
        : "";

    useEffect(() => {
        const fetchProfilePins = async () => {
            try {
                setLoading(true);
                setError("");

                const [myResponse, allResponse] = await Promise.all([
                    api.get(`/pins/user/${user._id}`),
                    api.get("/pins")
                ]);

                const created = myResponse.data.pins || [];
                const allPins = allResponse.data.pins || [];

                setMyPins(created);

                const saved = allPins.filter(pin =>
                    pin.savedBy?.some(
                        item =>
                            (item._id || item).toString() ===
                            user._id.toString()
                    )
                );

                setSavedPins(saved);

            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Unable to load profile pins."
                );
            } finally {
                setLoading(false);
            }
        };

        if (user?._id) {
            fetchProfilePins();
        }
    }, [user]);

    const handleDelete = (id) => {
        setMyPins(previous =>
            previous.filter(pin => pin._id !== id)
        );
    };

    const activePins =
        activeTab === "created" ? myPins : savedPins;

    return (
        <>
            <Navbar />

            <main className="page-container profile-page">

                <section className="profile-header">

                    <div className="profile-cover"></div>

                    <div className="profile-content">

                        <div className="profile-avatar">
                            {profileImage ? (
                                <img
                                    src={profileImage}
                                    alt="Profile"
                                />
                            ) : (
                                user?.username?.charAt(0).toUpperCase() || (
                                    <UserRound size={36} />
                                )
                            )}
                        </div>

                        <span className="profile-label">
                            PINSPACE MEMBER
                        </span>

                        <h1>{user?.username || "Your Profile"}</h1>

                        <p>{user?.email}</p>

                        <Link
                            to="/edit-profile"
                            className="edit-profile-link"
                        >
                            <Settings size={17} />
                            Edit Profile
                        </Link>

                        <div className="profile-stats">

                            <div className="profile-stat">
                                <strong>{myPins.length}</strong>
                                <span>Created Pins</span>
                            </div>

                            <div className="profile-stat-divider"></div>

                            <div className="profile-stat">
                                <strong>{savedPins.length}</strong>
                                <span>Saved Pins</span>
                            </div>

                        </div>
                    </div>
                </section>

                <section className="profile-collection">

                    <div className="collection-heading">
                        <div>
                            <h2>Your collection</h2>
                            <p>
                                Manage your inspiration in one place.
                            </p>
                        </div>
                    </div>

                    <div className="profile-tabs">

                        <button
                            className={activeTab === "created" ? "active" : ""}
                            onClick={() => setActiveTab("created")}
                        >
                            <LayoutGrid size={17} />
                            Created
                            <span className="tab-count">
                                {myPins.length}
                            </span>
                        </button>

                        <button
                            className={activeTab === "saved" ? "active" : ""}
                            onClick={() => setActiveTab("saved")}
                        >
                            <Bookmark size={17} />
                            Saved
                            <span className="tab-count">
                                {savedPins.length}
                            </span>
                        </button>

                    </div>

                    {loading ? (
                        <div className="loading">
                            <Image size={25} />
                            <p>Loading your collection...</p>
                        </div>
                    ) : error ? (
                        <div className="error-message">
                            {error}
                        </div>
                    ) : (
                        <PinGrid
                            pins={activePins}
                            onDelete={
                                activeTab === "created"
                                    ? handleDelete
                                    : undefined
                            }
                        />
                    )}

                </section>
            </main>
        </>
    );
};

export default Profile;
