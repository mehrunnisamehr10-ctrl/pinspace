
import { useState } from "react";
import { Heart, Trash2, LoaderCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const PinCard = ({ pin, onDelete }) => {
    const { user } = useAuth();

    const [saved, setSaved] = useState(
        pin.savedBy?.some(
            item => (item._id || item).toString() === user?._id
        ) || false
    );

    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const isOwner =
        (pin.user?._id || pin.user)?.toString() === user?._id?.toString();

    const handleSave = async () => {
        if (saving) return;

        try {
            setSaving(true);

            const response = await api.put(`/pins/${pin._id}/save`);

            setSaved(response.data.saved);
        } catch (error) {
            alert(error.response?.data?.message || "Unable to save pin.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (deleting) return;

        const confirmed = window.confirm(
            "Are you sure you want to delete this pin? This action cannot be undone."
        );

        if (!confirmed) return;

        try {
            setDeleting(true);

            await api.delete(`/pins/${pin._id}`);

            onDelete?.(pin._id);
        } catch (error) {
            alert(error.response?.data?.message || "Unable to delete pin.");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <article className="pin-card">
            <div className="pin-image-wrapper">
                <img
                    src={`http://localhost:5000${pin.image}`}
                    alt={pin.title}
                    className="pin-image"
                    loading="lazy"
                />

                <button
                    className={`pin-save-overlay ${saved ? "saved" : ""}`}
                    onClick={handleSave}
                    disabled={saving}
                    title={saved ? "Unsave pin" : "Save pin"}
                    aria-label={saved ? "Unsave pin" : "Save pin"}
                >
                    {saving ? (
                        <LoaderCircle size={19} className="spin-icon" />
                    ) : (
                        <Heart
                            size={20}
                            fill={saved ? "currentColor" : "none"}
                        />
                    )}
                </button>
            </div>

            <div className="pin-info">
                <h3>{pin.title}</h3>

                {pin.description && (
                    <p>{pin.description}</p>
                )}

                <div className="pin-footer">
                    <div className="pin-author">
                        <span className="author-avatar">
                            {pin.user?.username?.charAt(0).toUpperCase() || "U"}
                        </span>

                        <span className="author-name">
                            {pin.user?.username || "Unknown"}
                        </span>
                    </div>

                    <div className="pin-actions">
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className={saved ? "saved" : ""}
                            title={saved ? "Unsave pin" : "Save pin"}
                            aria-label={saved ? "Unsave pin" : "Save pin"}
                        >
                            <Heart
                                size={18}
                                fill={saved ? "currentColor" : "none"}
                            />
                        </button>

                        {isOwner && (
                            <button
                                onClick={handleDelete}
                                disabled={deleting}
                                className="delete-pin-btn"
                                title="Delete pin"
                                aria-label="Delete pin"
                            >
                                {deleting ? (
                                    <LoaderCircle size={17} className="spin-icon" />
                                ) : (
                                    <Trash2 size={17} />
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
};

export default PinCard;
