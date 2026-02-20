import os

projects = [
    "care-coordinator",
    "hos-admin",
    "lab-technician",
    "pharmacist",
    "super-admin",
    "doctor"
]

def get_page_content(project):
    # I'll try to find the original content or just rebuild the protected dashboard part
    # Actually, I'll just look for the main return and rebuild the component.
    # But since I already modified them, I'll just fix the broken logic.
    pass

# I'll just rewrite the whole page logic more robustly.
# I'll use a template for the auth check and wrap the existing components.

for p in projects:
    page_path = f"{p}/app/page.tsx"
    with open(page_path, "r") as f:
        content = f.read()
    
    # Extract the original dashboard structure (everything after export default function ... { )
    # This is tricky because I broke the function body.
    # Let's try to restore it if possible, or just fix it.
    
    # I'll just manually fix the doctor one and then apply similar fixes.
