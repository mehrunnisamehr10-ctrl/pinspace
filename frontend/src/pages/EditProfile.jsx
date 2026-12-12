
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Camera,
    ArrowLeft,
    UserRound,
    Trash2,
    Save
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

const API_ORIGIN = (
    import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const getImageUrl = (image) => {
    if (!image) return "";
    return image.startsWith("http")
        ? image
        : `${API_ORIGIN}${image}`;
};

const EditProfile = () => {
    const { user, updateProfile } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState(user?.username || "");
    const [image, setImage] = useState(null);
    const [removeImage, setRemoveImage] = useState(false);
    const [preview, setPreview] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        if (!image) {
            setPreview("");
            return;
        }

        const objectUrl = URL.createObjectURL(image);
        setPreview(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [image]);

    const handleImageChange = (e) => {
        const selectedFile = e.target.files[0];

        if (!selectedFile) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(selectedFile.type)) {
            setError("Only JPG, PNG and WEBP images are allowed.");
            e.target.value = "";
            return;
        }

        if (selectedFile.size > 5 * 1024 * 1024) {
            setError("Image size must be less than 5 MB.");
            e.target.value = "";
            return;
        }

        setError("");
        setSuccess("");
        setImage(selectedFile);
        setRemoveImage(false);
    };

    const handleRemoveImage = () => {
        setImage(null);
        setRemoveImage(true);
        setError("");
        setSuccess("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (username.trim().length < 3) {
            setError("Username must contain at least 3 characters.");
            return;
        }

        const formData = new FormData();

        formData.append("username", username.trim());
        formData.append(
            "removeProfileImage",
            removeImage ? "true" : "false"
        );

        if (image) {
            formData.append("profileImage", image);
        }

        try {
            setSaving(true);

            await updateProfile(formData);

            setSuccess("Your profile has been updated!");

            setTimeout(() => {
                navigate("/profile");
            }, 800);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update your profile."
            );
        } finally {
            setSaving(false);
        }
    };

    const currentImage = preview ||
        (!removeImage ? getImageUrl(user?.profileImage) : "");

    return (
        <>
            <Navbar />

            <main className="page-container edit-profile-page">

                <div className="edit-profile-heading">
                    <Link to="/profile" className="back-profile-link">
                        <ArrowLeft size={18} />
                        Back to Profile
                    </Link>

                    <h1>Edit your profile</h1>

                    <p>
                        Update your profile picture and personal details.
                    </p>
                </div>

                <form
                    className="edit-profile-card"
                    onSubmit={handleSubmit}
                >
                    <div className="edit-avatar-section">

                        <div className="edit-avatar">
                            {currentImage ? (
                                <img
                                    src={currentImage}
                                    alt="Profile preview"
                                />
                            ) : (
                                <span>
                                    {user?.username?.charAt(0).toUpperCase() || (
                                        <UserRound size={42} />
                                    )}
                                </span>
                            )}
                        </div>

                        <div className="edit-avatar-info">
                            <h3>Profile Picture</h3>

                            <p>
                                Upload a clear picture for your PinSpace profile.
                            </p>

                            <div className="avatar-actions">
                                <label
                                    htmlFor="profile-image"
                                    className="upload-avatar-btn"
                                >
                                    <Camera size={16} />
                                    Change Picture
                                </label>

                                <input
                                    id="profile-image"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleImageChange}
                                    hidden
                                />

                                {(user?.profileImage || image) && !removeImage && (
                                    <button
                                        type="button"
                                        className="remove-avatar-btn"
                                        onClick={handleRemoveImage}
                                    >
                                        <Trash2 size={16} />
                                        Remove
                                    </button>
                                )}

                                {removeImage && (
                                    <button
                                        type="button"
                                        className="undo-avatar-btn"
                                        onClick={() => setRemoveImage(false)}
                                    >
                                        Undo Remove
                                    </button>
                                )}
                            </div>

                            <small>JPG, PNG or WEBP · Maximum 5 MB</small>
                        </div>
                    </div>

                    <div className="edit-profile-divider"></div>

                    <div className="edit-form-group">
                        <label htmlFor="username">Username</label>

                        <input
                            id="username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Enter your username"
                            minLength={3}
                            maxLength={30}
                            required
                        />

                        <small>
                            Your username must contain at least 3 characters.
                        </small>
                    </div>

                    <div className="edit-form-group">
                        <label htmlFor="email">Email Address</label>

                        <input
                            id="email"
                            type="email"
                            value={user?.email || ""}
                            readOnly
                        />

                        <small>
                            Your email address cannot be changed here.
                        </small>
                    </div>

                    {error && (
                        <div className="edit-error">{error}</div>
                    )}

                    {success && (
                        <div className="edit-success">{success}</div>
                    )}

                    <div className="edit-profile-footer">
                        <button
                            type="button"
                            className="cancel-edit-btn"
                            onClick={() => navigate("/profile")}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="save-profile-btn"
                            disabled={saving}
                        >
                            <Save size={17} />
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </form>
            </main>
        </>
    );
};

export default EditProfile;
