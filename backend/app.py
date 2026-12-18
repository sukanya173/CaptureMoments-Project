"""
CaptureMoments - Photographer Booking Platform
Backend: Python Flask REST API
Storage: In-memory Python lists & dictionaries (no database)
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime, date, timedelta, timezone
import uuid
import random

app = Flask(__name__)
CORS(app)

# ---------------------------------------------------------------------------
# In-memory data stores
# ---------------------------------------------------------------------------
users = []        # all users: customers, photographers, admin
bookings = []     # all bookings
categories = []   # photography categories
notifications = []  # notifications per user
activities = []   # platform activity log for admin

def now_iso():
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")

def new_id(prefix=""):
    return prefix + uuid.uuid4().hex[:8]

def public_user(u):
    if not u:
        return None
    return {k: v for k, v in u.items() if k != "password"}

def find_user(uid):
    for u in users:
        if u["id"] == uid:
            return u
    return None

def find_user_by_email(email):
    for u in users:
        if u["email"].lower() == email.lower():
            return u
    return None

def add_notification(user_id, title, message, type_="info"):
    notifications.append({
        "id": new_id("n_"),
        "user_id": user_id,
        "title": title,
        "message": message,
        "type": type_,
        "read": False,
        "created_at": now_iso(),
    })

def log_activity(action, details, user_id=None):
    activities.insert(0, {
        "id": new_id("a_"),
        "action": action,
        "details": details,
        "user_id": user_id,
        "created_at": now_iso(),
    })
    # keep last 100
    del activities[100:]

def make_token(user):
    # Simple demo token (not JWT) - encodes id + role
    return f"cm_{user['id']}_{user['role']}"

def get_auth_user():
    """Read user from Authorization header: Bearer cm_<id>_<role>"""
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        return None
    token = auth.replace("Bearer ", "").strip()
    # token format: cm_<id>_<role> where <id> itself may contain underscores
    # e.g. cm_u_cust1_customer -> id = u_cust1, role = customer
    if not token.startswith("cm_"):
        return None
    rest = token[3:]
    if "_" not in rest:
        return None
    uid, _role = rest.rsplit("_", 1)
    return find_user(uid)

def require_role(*roles):
    user = get_auth_user()
    if not user:
        return None, (jsonify({"error": "Unauthorized. Please login."}), 401)
    if user["role"] not in roles:
        return None, (jsonify({"error": "Forbidden. Insufficient permissions."}), 403)
    return user, None

def err(msg, code=400):
    return jsonify({"error": msg}), code

# ---------------------------------------------------------------------------
# Seed data
# ---------------------------------------------------------------------------
def seed_data():
    global users, bookings, categories, notifications, activities
    if users:
        return

    # Categories
    cats = [
        {"id": "cat_wedding", "name": "Wedding", "icon": "💍", "description": "Wedding & pre-wedding shoots"},
        {"id": "cat_portrait", "name": "Portrait", "icon": "👤", "description": "Personal & family portraits"},
        {"id": "cat_event", "name": "Event", "icon": "🎉", "description": "Birthdays, parties & corporate events"},
        {"id": "cat_fashion", "name": "Fashion", "icon": "👗", "description": "Fashion & portfolio shoots"},
        {"id": "cat_travel", "name": "Travel", "icon": "✈️", "description": "Travel & destination photography"},
        {"id": "cat_product", "name": "Product", "icon": "📦", "description": "Product & e-commerce photography"},
        {"id": "cat_maternity", "name": "Maternity", "icon": "🤰", "description": "Maternity & newborn shoots"},
        {"id": "cat_sports", "name": "Sports", "icon": "⚽", "description": "Sports & action photography"},
    ]
    categories.extend(cats)

    # Admin
    users.append({
        "id": "u_admin", "name": "Platform Admin", "email": "admin@capturemoments.com",
        "password": "admin123", "role": "admin", "phone": "+91 90000 00000",
        "location": "Hyderabad, India", "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80",
        "bio": "CaptureMoments platform administrator.", "created_at": now_iso(),
    })

    # Demo customer
    users.append({
        "id": "u_cust1", "name": "Priya Sharma", "email": "customer@demo.com",
        "password": "customer123", "role": "customer", "phone": "+91 98765 43210",
        "location": "Hyderabad, India", "avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
        "bio": "Love capturing memories. Looking for a wedding photographer!",
        "created_at": now_iso(),
    })
    users.append({
        "id": "u_cust2", "name": "Rahul Verma", "email": "rahul@demo.com",
        "password": "customer123", "role": "customer", "phone": "+91 91234 56789",
        "location": "Bangalore, India", "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
        "bio": "Event organizer. Need photographers for corporate events.",
        "created_at": now_iso(),
    })

    # Photographers (approved demo data)
    photographers = [
        {
            "id": "u_ph1", "name": "Arjun Mehta", "email": "photographer@demo.com", "password": "photo123",
            "role": "photographer", "phone": "+91 99887 76655", "location": "Hyderabad, India",
            "avatar": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
            "bio": "Award-winning wedding photographer with 8+ years of experience. I specialize in candid, emotional storytelling that turns your big day into timeless memories.",
            "experience": 8, "categories": ["Wedding", "Portrait", "Event"], "price_per_hour": 3500,
            "rating": 4.9, "reviews_count": 127, "status": "approved",
            "portfolio": [
                "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80",
            ],
            "packages": [
                {"id": "pkg1", "name": "Silver Wedding", "price": 24999, "duration": "6 hours", "features": ["300+ edited photos", "1 photographer", "Online gallery", "USB delivery"]},
                {"id": "pkg2", "name": "Gold Wedding", "price": 49999, "duration": "Full day", "features": ["600+ edited photos", "2 photographers", "Cinematic film", "Premium album", "Online gallery"]},
                {"id": "pkg3", "name": "Portrait Session", "price": 4999, "duration": "2 hours", "features": ["50 edited photos", "1 location", "Online gallery"]},
            ],
            "availability": {},
            "created_at": now_iso(),
        },
        {
            "id": "u_ph2", "name": "Sneha Reddy", "email": "sneha@demo.com", "password": "photo123",
            "role": "photographer", "phone": "+91 90123 45678", "location": "Hyderabad, India",
            "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
            "bio": "Portrait & fashion specialist. I love natural light and authentic expressions. 6 years capturing beauty in everyday moments.",
            "experience": 6, "categories": ["Portrait", "Fashion", "Maternity"], "price_per_hour": 2800,
            "rating": 4.8, "reviews_count": 94, "status": "approved",
            "portfolio": [
                "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80",
            ],
            "packages": [
                {"id": "pkg4", "name": "Portrait Basic", "price": 3999, "duration": "1 hour", "features": ["30 edited photos", "1 outfit", "Online gallery"]},
                {"id": "pkg5", "name": "Fashion Portfolio", "price": 9999, "duration": "3 hours", "features": ["80 edited photos", "3 outfits", "Makeup assistance"]},
            ],
            "availability": {},
            "created_at": now_iso(),
        },
        {
            "id": "u_ph3", "name": "Vikram Singh", "email": "vikram@demo.com", "password": "photo123",
            "role": "photographer", "phone": "+91 88990 01122", "location": "Mumbai, India",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80",
            "bio": "Event & travel photographer. From corporate galas to Himalayan expeditions, I capture stories wherever they happen.",
            "experience": 10, "categories": ["Event", "Travel", "Wedding"], "price_per_hour": 4200,
            "rating": 4.7, "reviews_count": 156, "status": "approved",
            "portfolio": [
                "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80",
            ],
            "packages": [
                {"id": "pkg6", "name": "Event Coverage", "price": 14999, "duration": "5 hours", "features": ["400+ photos", "1 photographer", "Same-day preview"]},
                {"id": "pkg7", "name": "Travel Shoot", "price": 19999, "duration": "Full day", "features": ["500+ photos", "Destination coverage", "Cinematic reel"]},
            ],
            "availability": {},
            "created_at": now_iso(),
        },
        {
            "id": "u_ph4", "name": "Ananya Iyer", "email": "ananya@demo.com", "password": "photo123",
            "role": "photographer", "phone": "+91 77665 54433", "location": "Bangalore, India",
            "avatar": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
            "bio": "Product & commercial photographer for brands. Clean, creative product stories that convert. Studio + lifestyle expertise.",
            "experience": 5, "categories": ["Product", "Fashion", "Portrait"], "price_per_hour": 3200,
            "rating": 4.8, "reviews_count": 73, "status": "approved",
            "portfolio": [
                "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1554080353-a576cf803bda?auto=format&fit=crop&w=800&q=80",
            ],
            "packages": [
                {"id": "pkg8", "name": "Product Pack (20)", "price": 7999, "duration": "Half day", "features": ["20 product photos", "White background", "Retouched"]},
                {"id": "pkg9", "name": "Brand Campaign", "price": 24999, "duration": "Full day", "features": ["100+ photos", "Lifestyle + studio", "Art direction"]},
            ],
            "availability": {},
            "created_at": now_iso(),
        },
        {
            "id": "u_ph5", "name": "Kabir Malhotra", "email": "kabir@demo.com", "password": "photo123",
            "role": "photographer", "phone": "+91 66554 43322", "location": "Delhi, India",
            "avatar": "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80",
            "bio": "Wedding filmmaker & photographer duo lead. Cinematic wedding stories with drone coverage. 12 years, 300+ weddings.",
            "experience": 12, "categories": ["Wedding", "Event"], "price_per_hour": 5000,
            "rating": 5.0, "reviews_count": 210, "status": "approved",
            "portfolio": [
                "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1471341971476-ae15ff5dd4ea?auto=format&fit=crop&w=800&q=80",
            ],
            "packages": [
                {"id": "pkg10", "name": "Cinematic Wedding", "price": 79999, "duration": "2 days", "features": ["Photo + film", "Drone coverage", "Teaser + full film", "Premium album"]},
                {"id": "pkg11", "name": "Wedding Classic", "price": 39999, "duration": "Full day", "features": ["500+ photos", "2 photographers", "Online gallery"]},
            ],
            "availability": {},
            "created_at": now_iso(),
        },
        {
            "id": "u_ph6", "name": "Meera Nair", "email": "meera@demo.com", "password": "photo123",
            "role": "photographer", "phone": "+91 55443 32211", "location": "Chennai, India",
            "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80",
            "bio": "Maternity & family photographer. Gentle, patient, and obsessed with soft light. Your family's story, beautifully told.",
            "experience": 7, "categories": ["Maternity", "Portrait", "Event"], "price_per_hour": 2600,
            "rating": 4.9, "reviews_count": 88, "status": "approved",
            "portfolio": [
                "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1493863641943-9b68992a8d07?auto=format&fit=crop&w=800&q=80",
            ],
            "packages": [
                {"id": "pkg12", "name": "Maternity Session", "price": 5999, "duration": "2 hours", "features": ["60 edited photos", "2 outfits", "Partner shots"]},
                {"id": "pkg13", "name": "Family Shoot", "price": 4499, "duration": "1.5 hours", "features": ["50 edited photos", "Outdoor location"]},
            ],
            "availability": {},
            "created_at": now_iso(),
        },
        {
            "id": "u_ph7", "name": "Rohan Kapoor", "email": "rohan@demo.com", "password": "photo123",
            "role": "photographer", "phone": "+91 44332 21100", "location": "Pune, India",
            "avatar": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80",
            "bio": "Sports & action photographer. Former state-level athlete turned pro shooter. I freeze the moments others miss.",
            "experience": 9, "categories": ["Sports", "Event", "Travel"], "price_per_hour": 3800,
            "rating": 4.6, "reviews_count": 65, "status": "approved",
            "portfolio": [
                "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1471341971476-ae15ff5dd4ea?auto=format&fit=crop&w=800&q=80",
            ],
            "packages": [
                {"id": "pkg14", "name": "Match Coverage", "price": 11999, "duration": "Full match", "features": ["300+ action shots", "Same-day delivery"]},
                {"id": "pkg15", "name": "Sports Portrait", "price": 3499, "duration": "1 hour", "features": ["40 edited photos", "Kit included"]},
            ],
            "availability": {},
            "created_at": now_iso(),
        },
        {
            "id": "u_ph8", "name": "Ishita Bose", "email": "ishita@demo.com", "password": "photo123",
            "role": "photographer", "phone": "+91 33221 10099", "location": "Kolkata, India",
            "avatar": "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80",
            "bio": "Fine-art portrait artist. I blend classical painting aesthetics with modern photography for portraits that feel like art.",
            "experience": 6, "categories": ["Portrait", "Fashion", "Wedding"], "price_per_hour": 3000,
            "rating": 4.7, "reviews_count": 79, "status": "approved",
            "portfolio": [
                "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80",
            ],
            "packages": [
                {"id": "pkg16", "name": "Fine-Art Portrait", "price": 6999, "duration": "2 hours", "features": ["40 fine-art edits", "Print-ready files"]},
                {"id": "pkg17", "name": "Wedding Portrait", "price": 18999, "duration": "Half day", "features": ["250+ photos", "Couple session"]},
            ],
            "availability": {},
            "created_at": now_iso(),
        },
        # Pending photographer for admin demo
        {
            "id": "u_ph_pending", "name": "New Photographer", "email": "newphoto@demo.com", "password": "photo123",
            "role": "photographer", "phone": "+91 90000 11111", "location": "Jaipur, India",
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
            "bio": "Upcoming photographer waiting for approval.", "experience": 2,
            "categories": ["Portrait"], "price_per_hour": 2000, "rating": 0, "reviews_count": 0,
            "status": "pending", "portfolio": [], "packages": [], "availability": {},
            "created_at": now_iso(),
        },
    ]
    users.extend(photographers)

    # Availability: mark next 14 days mostly available, a few unavailable
    today = date.today()
    for p in photographers:
        if p["status"] != "approved":
            continue
        avail = {}
        for i in range(0, 21):
            d = (today + timedelta(days=i)).isoformat()
            # random unavailable days
            avail[d] = random.random() > 0.25
        p["availability"] = avail

    # Sample bookings
    sample_bookings = [
        {"id": "b_001", "customer_id": "u_cust1", "photographer_id": "u_ph1", "event_type": "Wedding", "date": (today + timedelta(days=5)).isoformat(), "time": "09:00 AM", "location": "Hyderabad, India", "package_name": "Gold Wedding", "price": 49999, "status": "Accepted", "notes": "Traditional Telugu wedding at a heritage venue.", "created_at": now_iso()},
        {"id": "b_002", "customer_id": "u_cust1", "photographer_id": "u_ph2", "event_type": "Portrait", "date": (today + timedelta(days=3)).isoformat(), "time": "04:00 PM", "location": "Hyderabad, India", "package_name": "Portrait Basic", "price": 3999, "status": "Pending", "notes": "Family portrait session.", "created_at": now_iso()},
        {"id": "b_003", "customer_id": "u_cust2", "photographer_id": "u_ph3", "event_type": "Event", "date": (today + timedelta(days=7)).isoformat(), "time": "06:00 PM", "location": "Bangalore, India", "package_name": "Event Coverage", "price": 14999, "status": "Accepted", "notes": "Corporate annual day event, 300 guests.", "created_at": now_iso()},
        {"id": "b_004", "customer_id": "u_cust1", "photographer_id": "u_ph5", "event_type": "Wedding", "date": (today - timedelta(days=10)).isoformat(), "time": "10:00 AM", "location": "Hyderabad, India", "package_name": "Wedding Classic", "price": 39999, "status": "Completed", "notes": "Engagement shoot.", "created_at": now_iso()},
        {"id": "b_005", "customer_id": "u_cust2", "photographer_id": "u_ph4", "event_type": "Product", "date": (today + timedelta(days=2)).isoformat(), "time": "11:00 AM", "location": "Bangalore, India", "package_name": "Product Pack (20)", "price": 7999, "status": "Pending", "notes": "New product launch photos.", "created_at": now_iso()},
        {"id": "b_006", "customer_id": "u_cust1", "photographer_id": "u_ph6", "event_type": "Maternity", "date": (today + timedelta(days=9)).isoformat(), "time": "03:00 PM", "location": "Hyderabad, India", "package_name": "Maternity Session", "price": 5999, "status": "Pending", "notes": "Outdoor maternity shoot.", "created_at": now_iso()},
    ]
    bookings.extend(sample_bookings)

    # Notifications
    add_notification("u_cust1", "Booking Accepted", "Arjun Mehta accepted your Wedding booking.", "success")
    add_notification("u_cust1", "New Request", "Your portrait request is pending photographer confirmation.", "info")
    add_notification("u_ph1", "New Booking Request", "Priya Sharma requested a Wedding booking.", "info")
    add_notification("u_ph2", "New Booking Request", "Priya Sharma requested a Portrait booking.", "info")
    add_notification("u_admin", "New Photographer", "New Photographer registered and is awaiting approval.", "warning")

    # Activities
    log_activity("User Registration", "Priya Sharma registered as Customer", "u_cust1")
    log_activity("Booking Created", "Booking b_001 created for Wedding", "u_cust1")
    log_activity("Photographer Approved", "Arjun Mehta approved by admin", "u_admin")
    log_activity("Booking Accepted", "Booking b_001 accepted by photographer", "u_ph1")

seed_data()

# ---------------------------------------------------------------------------
# Health & categories
# ---------------------------------------------------------------------------
@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "message": "CaptureMoments API is running", "users": len(users), "bookings": len(bookings)})

@app.route("/api/categories", methods=["GET"])
def get_categories():
    return jsonify(categories)

@app.route("/api/categories", methods=["POST"])
def create_category():
    user, err_resp = require_role("admin")
    if err_resp:
        return err_resp
    data = request.get_json() or {}
    name = (data.get("name") or "").strip()
    if not name:
        return err("Category name is required")
    if any(c["name"].lower() == name.lower() for c in categories):
        return err("Category already exists")
    cat = {"id": new_id("cat_"), "name": name, "icon": data.get("icon", "📸"), "description": data.get("description", "")}
    categories.append(cat)
    log_activity("Category Created", f"Category '{name}' created by admin", user["id"])
    return jsonify(cat), 201

@app.route("/api/categories/<cid>", methods=["DELETE"])
def delete_category(cid):
    user, err_resp = require_role("admin")
    if err_resp:
        return err_resp
    for i, c in enumerate(categories):
        if c["id"] == cid:
            removed = categories.pop(i)
            log_activity("Category Deleted", f"Category '{removed['name']}' deleted", user["id"])
            return jsonify({"message": "Category deleted"})
    return err("Category not found", 404)

# ---------------------------------------------------------------------------
# Auth
# ---------------------------------------------------------------------------
@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    password = data.get("password") or ""
    role = (data.get("role") or "customer").strip().lower()

    if not name or not email or not password:
        return err("Name, email and password are required")
    if role not in ["customer", "photographer"]:
        return err("Role must be 'customer' or 'photographer'")
    if len(password) < 6:
        return err("Password must be at least 6 characters")
    if "@" not in email:
        return err("Valid email is required")
    if find_user_by_email(email):
        return err("Email already registered")

    user = {
        "id": new_id("u_"),
        "name": name,
        "email": email,
        "password": password,
        "role": role,
        "phone": data.get("phone", ""),
        "location": data.get("location", ""),
        "avatar": data.get("avatar", "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80"),
        "bio": data.get("bio", ""),
        "created_at": now_iso(),
    }
    if role == "photographer":
        user.update({
            "experience": int(data.get("experience") or 0),
            "categories": data.get("categories") or [],
            "price_per_hour": int(data.get("price_per_hour") or 2500),
            "rating": 0, "reviews_count": 0, "status": "pending",
            "portfolio": data.get("portfolio") or [], "packages": data.get("packages") or [],
            "availability": {},
        })
    users.append(user)
    log_activity("User Registration", f"{name} registered as {role}", user["id"])
    if role == "photographer":
        # notify admins
        for u in users:
            if u["role"] == "admin":
                add_notification(u["id"], "New Photographer", f"{name} registered and is awaiting approval.", "warning")
    return jsonify({"user": public_user(user), "token": make_token(user)}), 201

@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip()
    password = data.get("password") or ""
    user = find_user_by_email(email)
    if not user or user["password"] != password:
        return err("Invalid email or password", 401)
    log_activity("Login", f"{user['name']} logged in", user["id"])
    return jsonify({"user": public_user(user), "token": make_token(user)})

@app.route("/api/auth/me", methods=["GET"])
def me():
    user = get_auth_user()
    if not user:
        return err("Unauthorized", 401)
    return jsonify(public_user(user))

@app.route("/api/users/<uid>", methods=["PUT"])
def update_user(uid):
    user = get_auth_user()
    if not user:
        return err("Unauthorized", 401)
    target = find_user(uid)
    if not target:
        return err("User not found", 404)
    if user["id"] != uid and user["role"] != "admin":
        return err("Forbidden", 403)
    data = request.get_json() or {}
    for field in ["name", "phone", "location", "avatar", "bio", "experience", "price_per_hour", "categories"]:
        if field in data:
            target[field] = data[field]
    if "password" in data and data["password"]:
        if len(data["password"]) < 6:
            return err("Password must be at least 6 characters")
        target["password"] = data["password"]
    return jsonify(public_user(target))

# ---------------------------------------------------------------------------
# Photographers
# ---------------------------------------------------------------------------
@app.route("/api/photographers", methods=["GET"])
def list_photographers():
    search = (request.args.get("search") or "").lower()
    category = (request.args.get("category") or "").lower()
    location = (request.args.get("location") or "").lower()
    min_price = request.args.get("min_price")
    max_price = request.args.get("max_price")
    min_rating = request.args.get("min_rating")

    result = [u for u in users if u["role"] == "photographer" and u.get("status") == "approved"]
    if search:
        result = [u for u in result if search in u["name"].lower() or search in (u.get("bio") or "").lower()]
    if category:
        result = [u for u in result if any(category in c.lower() for c in u.get("categories", []))]
    if location:
        result = [u for u in result if location in (u.get("location") or "").lower()]
    if min_price:
        result = [u for u in result if u.get("price_per_hour", 0) >= int(min_price)]
    if max_price:
        result = [u for u in result if u.get("price_per_hour", 0) <= int(max_price)]
    if min_rating:
        result = [u for u in result if u.get("rating", 0) >= float(min_rating)]
    return jsonify([public_user(u) for u in result])

@app.route("/api/photographers/<pid>", methods=["GET"])
def get_photographer(pid):
    u = find_user(pid)
    if not u or u["role"] != "photographer":
        return err("Photographer not found", 404)
    return jsonify(public_user(u))

@app.route("/api/photographers/<pid>/profile", methods=["PUT"])
def update_photographer_profile(pid):
    user, err_resp = require_role("photographer", "admin")
    if err_resp:
        return err_resp
    target = find_user(pid)
    if not target:
        return err("Photographer not found", 404)
    if user["id"] != pid and user["role"] != "admin":
        return err("Forbidden", 403)
    data = request.get_json() or {}
    for field in ["name", "phone", "location", "avatar", "bio", "experience", "price_per_hour", "categories"]:
        if field in data:
            target[field] = data[field]
    return jsonify(public_user(target))

@app.route("/api/photographers/<pid>/portfolio", methods=["POST"])
def add_portfolio_image(pid):
    user, err_resp = require_role("photographer", "admin")
    if err_resp:
        return err_resp
    target = find_user(pid)
    if not target:
        return err("Photographer not found", 404)
    if user["id"] != pid and user["role"] != "admin":
        return err("Forbidden", 403)
    data = request.get_json() or {}
    url = (data.get("url") or data.get("image") or "").strip()
    if not url:
        return err("Image URL is required")
    target.setdefault("portfolio", []).append(url)
    return jsonify(public_user(target)), 201

@app.route("/api/photographers/<pid>/portfolio/<int:index>", methods=["DELETE"])
def delete_portfolio_image(pid, index):
    user, err_resp = require_role("photographer", "admin")
    if err_resp:
        return err_resp
    target = find_user(pid)
    if not target:
        return err("Photographer not found", 404)
    if user["id"] != pid and user["role"] != "admin":
        return err("Forbidden", 403)
    portfolio = target.get("portfolio", [])
    if index < 0 or index >= len(portfolio):
        return err("Image not found", 404)
    portfolio.pop(index)
    return jsonify(public_user(target))

@app.route("/api/photographers/<pid>/packages", methods=["POST"])
def add_package(pid):
    user, err_resp = require_role("photographer", "admin")
    if err_resp:
        return err_resp
    target = find_user(pid)
    if not target:
        return err("Photographer not found", 404)
    if user["id"] != pid and user["role"] != "admin":
        return err("Forbidden", 403)
    data = request.get_json() or {}
    if not data.get("name") or not data.get("price"):
        return err("Package name and price are required")
    pkg = {
        "id": new_id("pkg_"),
        "name": data["name"],
        "price": int(data["price"]),
        "duration": data.get("duration", ""),
        "features": data.get("features") or [],
    }
    target.setdefault("packages", []).append(pkg)
    return jsonify(public_user(target)), 201

@app.route("/api/photographers/<pid>/packages/<pkg_id>", methods=["DELETE"])
def delete_package(pid, pkg_id):
    user, err_resp = require_role("photographer", "admin")
    if err_resp:
        return err_resp
    target = find_user(pid)
    if not target:
        return err("Photographer not found", 404)
    if user["id"] != pid and user["role"] != "admin":
        return err("Forbidden", 403)
    pkgs = target.get("packages", [])
    target["packages"] = [p for p in pkgs if p["id"] != pkg_id]
    return jsonify(public_user(target))

@app.route("/api/photographers/<pid>/availability", methods=["PUT"])
def update_availability(pid):
    user, err_resp = require_role("photographer", "admin")
    if err_resp:
        return err_resp
    target = find_user(pid)
    if not target:
        return err("Photographer not found", 404)
    if user["id"] != pid and user["role"] != "admin":
        return err("Forbidden", 403)
    data = request.get_json() or {}
    # data: {"availability": {"2026-12-20": true, ...}} or {"date": "...", "available": bool}
    if "availability" in data:
        target["availability"] = data["availability"]
    elif "date" in data:
        target.setdefault("availability", {})[data["date"]] = bool(data.get("available", True))
    else:
        return err("Provide availability dict or date+available")
    return jsonify(public_user(target))

@app.route("/api/photographers/<pid>/stats", methods=["GET"])
def photographer_stats(pid):
    user, err_resp = require_role("photographer", "admin")
    if err_resp:
        return err_resp
    target = find_user(pid)
    if not target:
        return err("Photographer not found", 404)
    if user["id"] != pid and user["role"] != "admin":
        return err("Forbidden", 403)
    my_bookings = [b for b in bookings if b["photographer_id"] == pid]
    total = len(my_bookings)
    upcoming = len([b for b in my_bookings if b["status"] in ["Pending", "Accepted"]])
    completed = len([b for b in my_bookings if b["status"] == "Completed"])
    earnings = sum(b["price"] for b in my_bookings if b["status"] in ["Accepted", "Completed"])
    pending = len([b for b in my_bookings if b["status"] == "Pending"])
    return jsonify({
        "total_bookings": total, "upcoming": upcoming, "completed": completed,
        "pending": pending, "earnings": earnings,
        "rating": target.get("rating", 0), "reviews": target.get("reviews_count", 0),
        "portfolio_count": len(target.get("portfolio", [])), "packages_count": len(target.get("packages", [])),
    })

# ---------------------------------------------------------------------------
# Bookings
# ---------------------------------------------------------------------------
VALID_STATUSES = ["Pending", "Accepted", "Rejected", "Cancelled", "Completed"]

@app.route("/api/bookings", methods=["GET"])
def list_bookings():
    user = get_auth_user()
    if not user:
        return err("Unauthorized", 401)
    # query params: status, photographer_id, customer_id
    status = request.args.get("status")
    result = bookings
    if user["role"] == "customer":
        result = [b for b in result if b["customer_id"] == user["id"]]
    elif user["role"] == "photographer":
        result = [b for b in result if b["photographer_id"] == user["id"]]
    # admin sees all
    if status:
        result = [b for b in result if b["status"] == status]
    # enrich with names
    enriched = []
    for b in result:
        cust = find_user(b["customer_id"])
        phot = find_user(b["photographer_id"])
        enriched.append({
            **b,
            "customer_name": cust["name"] if cust else "Unknown",
            "customer_email": cust["email"] if cust else "",
            "customer_phone": cust.get("phone", "") if cust else "",
            "photographer_name": phot["name"] if phot else "Unknown",
            "photographer_avatar": phot.get("avatar", "") if phot else "",
        })
    return jsonify(enriched)

@app.route("/api/bookings", methods=["POST"])
def create_booking():
    user, err_resp = require_role("customer")
    if err_resp:
        return err_resp
    data = request.get_json() or {}
    photographer_id = data.get("photographer_id")
    event_type = (data.get("event_type") or "").strip()
    date_str = (data.get("date") or "").strip()
    time_str = (data.get("time") or "").strip()
    location = (data.get("location") or "").strip()

    if not photographer_id or not event_type or not date_str or not time_str:
        return err("photographer_id, event_type, date and time are required")

    phot = find_user(photographer_id)
    if not phot or phot["role"] != "photographer":
        return err("Photographer not found", 404)
    if phot.get("status") != "approved":
        return err("Photographer is not available for booking", 400)

    # Availability check
    avail = phot.get("availability", {})
    if date_str in avail and avail[date_str] is False:
        return err("Photographer is unavailable on the selected date", 409)

    # Double booking prevention: same photographer + date + time with active status
    for b in bookings:
        if (b["photographer_id"] == photographer_id and b["date"] == date_str
                and b["time"] == time_str and b["status"] in ["Pending", "Accepted"]):
            return err("This time slot is already booked. Please choose another time.", 409)

    price = int(data.get("price") or phot.get("price_per_hour", 0))
    booking = {
        "id": new_id("b_"),
        "customer_id": user["id"],
        "photographer_id": photographer_id,
        "event_type": event_type,
        "date": date_str,
        "time": time_str,
        "location": location,
        "package_name": data.get("package_name", "Custom Package"),
        "price": price,
        "status": "Pending",
        "notes": data.get("notes", ""),
        "created_at": now_iso(),
    }
    bookings.append(booking)
    add_notification(photographer_id, "New Booking Request", f"{user['name']} requested a {event_type} booking on {date_str} at {time_str}.", "info")
    add_notification(user["id"], "Booking Request Sent", f"Your {event_type} booking request was sent to {phot['name']}.", "info")
    log_activity("Booking Created", f"Booking {booking['id']} created for {event_type} on {date_str}", user["id"])
    return jsonify(booking), 201

@app.route("/api/bookings/<bid>", methods=["GET"])
def get_booking(bid):
    user = get_auth_user()
    if not user:
        return err("Unauthorized", 401)
    for b in bookings:
        if b["id"] == bid:
            if user["role"] == "customer" and b["customer_id"] != user["id"]:
                return err("Forbidden", 403)
            if user["role"] == "photographer" and b["photographer_id"] != user["id"]:
                return err("Forbidden", 403)
            cust = find_user(b["customer_id"])
            phot = find_user(b["photographer_id"])
            return jsonify({**b, "customer_name": cust["name"] if cust else "", "photographer_name": phot["name"] if phot else ""})
    return err("Booking not found", 404)

@app.route("/api/bookings/<bid>/status", methods=["PATCH"])
def update_booking_status(bid):
    user = get_auth_user()
    if not user:
        return err("Unauthorized", 401)
    data = request.get_json() or {}
    new_status = data.get("status")
    if new_status not in VALID_STATUSES:
        return err(f"Status must be one of {VALID_STATUSES}")
    for b in bookings:
        if b["id"] == bid:
            # RBAC: customer can only cancel own; photographer can accept/reject/complete own; admin all
            if user["role"] == "customer":
                if b["customer_id"] != user["id"]:
                    return err("Forbidden", 403)
                if new_status != "Cancelled":
                    return err("Customers can only cancel bookings", 403)
            elif user["role"] == "photographer":
                if b["photographer_id"] != user["id"]:
                    return err("Forbidden", 403)
                if new_status not in ["Accepted", "Rejected", "Completed", "Cancelled"]:
                    return err("Invalid status for photographer", 403)
            b["status"] = new_status
            # Notify the other party
            other_id = b["photographer_id"] if user["role"] == "customer" else b["customer_id"]
            add_notification(other_id, "Booking Updated", f"Booking {bid} ({b['event_type']} on {b['date']}) is now {new_status}.", "info")
            log_activity("Booking Status Updated", f"Booking {bid} -> {new_status}", user["id"])
            return jsonify(b)
    return err("Booking not found", 404)

@app.route("/api/bookings/<bid>", methods=["DELETE"])
def cancel_booking(bid):
    user = get_auth_user()
    if not user:
        return err("Unauthorized", 401)
    for b in bookings:
        if b["id"] == bid:
            if user["role"] == "customer" and b["customer_id"] != user["id"]:
                return err("Forbidden", 403)
            if user["role"] == "photographer" and b["photographer_id"] != user["id"]:
                return err("Forbidden", 403)
            b["status"] = "Cancelled"
            return jsonify(b)
    return err("Booking not found", 404)

# ---------------------------------------------------------------------------
# Notifications
# ---------------------------------------------------------------------------
@app.route("/api/notifications", methods=["GET"])
def list_notifications():
    user = get_auth_user()
    if not user:
        return err("Unauthorized", 401)
    result = [n for n in notifications if n["user_id"] == user["id"]]
    result.sort(key=lambda x: x["created_at"], reverse=True)
    return jsonify(result)

@app.route("/api/notifications/<nid>/read", methods=["PATCH"])
def mark_notification_read(nid):
    user = get_auth_user()
    if not user:
        return err("Unauthorized", 401)
    for n in notifications:
        if n["id"] == nid and n["user_id"] == user["id"]:
            n["read"] = True
            return jsonify(n)
    return err("Notification not found", 404)

@app.route("/api/notifications/read-all", methods=["PATCH"])
def mark_all_read():
    user = get_auth_user()
    if not user:
        return err("Unauthorized", 401)
    for n in notifications:
        if n["user_id"] == user["id"]:
            n["read"] = True
    return jsonify({"message": "All notifications marked as read"})

# ---------------------------------------------------------------------------
# Admin
# ---------------------------------------------------------------------------
@app.route("/api/admin/stats", methods=["GET"])
def admin_stats():
    user, err_resp = require_role("admin")
    if err_resp:
        return err_resp
    customers = [u for u in users if u["role"] == "customer"]
    photographers = [u for u in users if u["role"] == "photographer"]
    pending_photographers = [u for u in photographers if u.get("status") == "pending"]
    revenue = sum(b["price"] for b in bookings if b["status"] in ["Accepted", "Completed"])
    by_status = {s: len([b for b in bookings if b["status"] == s]) for s in VALID_STATUSES}
    by_event = {}
    for b in bookings:
        by_event[b["event_type"]] = by_event.get(b["event_type"], 0) + 1
    return jsonify({
        "total_customers": len(customers),
        "total_photographers": len(photographers),
        "approved_photographers": len([p for p in photographers if p.get("status") == "approved"]),
        "pending_photographers": len(pending_photographers),
        "total_bookings": len(bookings),
        "revenue": revenue,
        "total_categories": len(categories),
        "bookings_by_status": by_status,
        "bookings_by_event": by_event,
        "pending_photographer_list": [public_user(p) for p in pending_photographers],
    })

@app.route("/api/admin/users", methods=["GET"])
def admin_users():
    user, err_resp = require_role("admin")
    if err_resp:
        return err_resp
    role = request.args.get("role")
    result = users
    if role:
        result = [u for u in users if u["role"] == role]
    return jsonify([public_user(u) for u in result])

@app.route("/api/admin/photographers/<pid>/status", methods=["PATCH"])
def admin_update_photographer_status(pid):
    user, err_resp = require_role("admin")
    if err_resp:
        return err_resp
    data = request.get_json() or {}
    status = data.get("status")
    if status not in ["approved", "rejected", "pending"]:
        return err("Status must be approved, rejected or pending")
    target = find_user(pid)
    if not target or target["role"] != "photographer":
        return err("Photographer not found", 404)
    target["status"] = status
    add_notification(pid, "Account Status", f"Your photographer account has been {status}.", "info")
    log_activity("Photographer Status Updated", f"{target['name']} -> {status}", user["id"])
    return jsonify(public_user(target))

@app.route("/api/admin/users/<uid>", methods=["DELETE"])
def admin_delete_user(uid):
    user, err_resp = require_role("admin")
    if err_resp:
        return err_resp
    target = find_user(uid)
    if not target:
        return err("User not found", 404)
    if target["role"] == "admin":
        return err("Cannot delete admin", 400)
    users.remove(target)
    # remove related bookings/notifications
    bookings[:] = [b for b in bookings if b["customer_id"] != uid and b["photographer_id"] != uid]
    notifications[:] = [n for n in notifications if n["user_id"] != uid]
    log_activity("User Deleted", f"{target['name']} ({target['role']}) deleted", user["id"])
    return jsonify({"message": "User deleted"})

@app.route("/api/admin/bookings", methods=["GET"])
def admin_bookings():
    user, err_resp = require_role("admin")
    if err_resp:
        return err_resp
    status = request.args.get("status")
    result = bookings
    if status:
        result = [b for b in result if b["status"] == status]
    enriched = []
    for b in result:
        cust = find_user(b["customer_id"])
        phot = find_user(b["photographer_id"])
        enriched.append({**b, "customer_name": cust["name"] if cust else "Deleted", "photographer_name": phot["name"] if phot else "Deleted"})
    return jsonify(enriched)

@app.route("/api/admin/activities", methods=["GET"])
def admin_activities():
    user, err_resp = require_role("admin")
    if err_resp:
        return err_resp
    return jsonify(activities)

# ---------------------------------------------------------------------------
# Error handlers
# ---------------------------------------------------------------------------
@app.errorhandler(404)
def not_found(e):
    return jsonify({"error": "API endpoint not found"}), 404

@app.errorhandler(500)
def server_error(e):
    return jsonify({"error": "Internal server error"}), 500

if __name__ == "__main__":
    print("=" * 60)
    print("  CaptureMoments API Server")
    print("  Running on http://0.0.0.0:5000")
    print("  Demo accounts:")
    print("    Admin:        admin@capturemoments.com / admin123")
    print("    Customer:     customer@demo.com / customer123")
    print("    Photographer: photographer@demo.com / photo123")
    print("=" * 60)
    app.run(host="0.0.0.0", port=5000, debug=True)
