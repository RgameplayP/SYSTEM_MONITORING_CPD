from fastapi import APIRouter

router = APIRouter()

@router.get("/check")
def check_auth():
    return {"message": "Permissions OK"}
