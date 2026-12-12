
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ImagePlus,
    Upload,
    X,
    Sparkles,
    ArrowLeft
} from "lucide-react";
import Navbar from "../components/Navbar";
import api from "../services/api";

const CreatePin = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        return () => {
            if (preview) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    const handleImage = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Only JPG, PNG and WEBP images are allowed.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image must not exceed 5MB.");
            e.target.value = "";
            return;
        }

        setError("");
        setImage(file);
        setPreview(URL.createObjectURL(file));
    };

    const removeImage = () => {
        setImage(null);
        setPreview("");

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!title.trim()) {
            setError("Please enter a title for your pin.");
            return;
        }

        if (!image) {
            setError("Please select an image.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const formData = new FormData();

            formData.append("title", title.trim());
            formData.append("description", description.trim());
            formData.append("image", image);

            await api.post("/pins", formData, {
                headers: {
                    "Content-Type": "multipart/form-data"
                }
            });

            navigate("/");
        } catch (error) {
            setError(
                error.response?.data?.message || "Unable to publish pin."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Navbar />

            <main className="page-container create-page">
                <div className="create-container">

                    <button
                        type="button"
                        className="back-link"
                        onClick={() => navigate("/")}
                    >
                        <ArrowLeft size={17} />
                        Back to Home
                    </button>

                    <div className="create-heading">
                        <span className="create-eyebrow">
                            <Sparkles size={15} />
                            SHARE YOUR INSPIRATION
                        </span>

                        <h1>Create something beautiful.</h1>

                        <p>
                            Upload an image, add your details, and share
                            your inspiration with the PinSpace community.
                        </p>
                    </div>

                    <form className="create-form" onSubmit={handleSubmit}>

                        <div className="upload-column">
                            <div className="upload-label">
                                <h3>Image</h3>
                                <span>Required</span>
                            </div>

                            <div className={`upload-area ${preview ? "has-preview" : ""}`}>
                                {preview ? (
                                    <>
                                        <img
                                            src={preview}
                                            alt="Pin preview"
                                            className="upload-preview"
                                        />

                                        <button
                                            type="button"
                                            className="preview-remove"
                                            onClick={removeImage}
                                            aria-label="Remove selected image"
                                        >
                                            <X size={18} />
                                        </button>
                                    </>
                                ) : (
                                    <div className="upload-placeholder">
                                        <div className="upload-icon">
                                            <ImagePlus size={34} />
                                        </div>

                                        <h3>Choose an image</h3>

                                        <p>
                                            Drag your creativity here or
                                            browse files from your device.
                                        </p>

                                        <label
                                            htmlFor="pin-image"
                                            className="browse-image-btn"
                                        >
                                            <Upload size={17} />
                                            Browse files
                                        </label>

                                        <span className="upload-format">
                                            JPG, PNG or WEBP · Maximum 5MB
                                        </span>
                                    </div>
                                )}

                                <input
                                    ref={fileInputRef}
                                    id="pin-image"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleImage}
                                    required={!image}
                                />
                            </div>

                            {image && (
                                <div className="selected-file">
                                    <div>
                                        <strong>{image.name}</strong>
                                        <span>
                                            {(image.size / (1024 * 1024)).toFixed(2)} MB
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={removeImage}
                                    >
                                        Remove
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="create-fields">
                            <div className="form-heading">
                                <h3>Pin details</h3>
                                <p>Give your image a title and description.</p>
                            </div>

                            <div className="field-group">
                                <label htmlFor="pin-title">Title</label>

                                <input
                                    id="pin-title"
                                    type="text"
                                    placeholder="Example: Minimal bedroom inspiration"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    maxLength={100}
                                    required
                                />

                                <span className="character-count">
                                    {title.length}/100
                                </span>
                            </div>

                            <div className="field-group">
                                <label htmlFor="pin-description">
                                    Description
                                </label>

                                <textarea
                                    id="pin-description"
                                    placeholder="Write something about your inspiration..."
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    maxLength={1000}
                                    rows={7}
                                />

                                <span className="character-count">
                                    {description.length}/1000
                                </span>
                            </div>

                            {error && (
                                <div className="error-message">
                                    {error}
                                </div>
                            )}

                            <div className="publish-note">
                                Your pin will be visible in the Home feed
                                after publishing.
                            </div>

                            <button
                                type="submit"
                                className="publish-btn"
                                disabled={loading}
                            >
                                {loading ? "Publishing your pin..." : "Publish Pin"}
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </>
    );
};

export default CreatePin;
