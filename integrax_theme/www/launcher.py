import frappe
from frappe.desk.desktop import get_workspace_sidebar_items

no_cache = 1


def get_context(context):
    if frappe.session.user == "Guest":
        frappe.local.flags.redirect_location = "/login?redirect-to=/launcher"
        raise frappe.Redirect

    sidebar = get_workspace_sidebar_items()
    pages = sidebar.get("pages", [])

    modules = []
    for p in pages:
        if not p.get("public") or p.get("is_hidden") or p.get("parent_page"):
            continue
        if p.get("name") in ("Welcome Workspace",):
            continue
        slug = frappe.scrub(p["name"]).replace("_", "-")
        modules.append({
            "name": p["name"],
            "title": frappe._(p.get("title") or p["name"]),
            "icon": p.get("icon") or "folder-normal",
            "route": f"/app/{slug}",
        })

    context.modules = modules
    context.user_fullname = frappe.utils.get_fullname(frappe.session.user)
    context.title = "IntegraX — Módulos"
