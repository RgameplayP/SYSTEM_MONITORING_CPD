# =====================================================
#   MODELOS COMPLETOS (SINCRONIZADOS CON EL SQL)
# =====================================================

import uuid
from sqlalchemy import (
    Column, String, Boolean, ForeignKey, Integer, JSON, TIMESTAMP, Text,
    text, Numeric, SmallInteger, func, Index
)
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from app.db_base import Base
from fastapi_users.db import SQLAlchemyBaseUserTableUUID

# =====================================================
#   USUARIOS, ROLES Y PERMISOS
# =====================================================
    
class User(SQLAlchemyBaseUserTableUUID, Base):
    __tablename__ = "users"

    full_name = Column(String, nullable=True)
    user_roles = relationship("UserRole", back_populates="user", cascade="all, delete", lazy="selectin")

    @property
    def roles(self):
        return [ur.role.name for ur in self.user_roles]

class Role(Base):
    __tablename__ = "roles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(50), unique=True, nullable=False)
    description = Column(String(255), nullable=True)

    user_roles = relationship("UserRole", back_populates="role", cascade="all, delete", lazy="selectin")
    permission_roles = relationship("PermissionRole", back_populates="role", cascade="all, delete", lazy="selectin")


class Permission(Base):
    __tablename__= "permissions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), unique=True, nullable=False)
    module = Column(String(100), nullable=True)

    permission_roles = relationship("PermissionRole", back_populates="permission", cascade="all, delete", lazy="selectin")


class UserRole(Base):
    __tablename__ = "user_roles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"))
    role_id = Column(UUID(as_uuid=True), ForeignKey("roles.id", ondelete="CASCADE"))

    user = relationship("User", back_populates="user_roles")
    role = relationship("Role", back_populates="user_roles")


class PermissionRole(Base):
    __tablename__ = "permission_roles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    role_id = Column(UUID(as_uuid=True), ForeignKey("roles.id", ondelete="CASCADE"))
    permission_id = Column(UUID(as_uuid=True), ForeignKey("permissions.id", ondelete="CASCADE"))

    role = relationship("Role", back_populates="permission_roles")
    permission = relationship("Permission", back_populates="permission_roles")


class Token(Base):
    __tablename__ = "tokens"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(50))
    email = Column(String(100))
    token_key = Column(String(255))

# =====================================================
#   PLC Y MOTORES
# =====================================================

class PLC(Base):
    __tablename__ = "plc"

    plc_id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    ip_address = Column(String)
    protocol = Column(String)
    location = Column(String)
    extra_metadata = Column("metadata", JSON)
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
    sensors = relationship("Sensor", back_populates="plc", lazy="selectin")

class Motor(Base):
    __tablename__ = "motor"

    motor_id = Column(Integer, primary_key=True, index=True)
    plc_id = Column(Integer, ForeignKey("plc.plc_id", ondelete="SET NULL"))
    coil_address = Column(String)
    name = Column(String, nullable=False)
    location = Column(String)
    description = Column(Text)
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

    plc = relationship("PLC", backref="motors", lazy="joined")

# =====================================================
#   SENSORES
# =====================================================

class SensorType(Base):
    __tablename__ = "sensor_type"

    sensor_type_id = Column(Integer, primary_key=True, autoincrement=True)
    code = Column(Text, unique=True, nullable=False)
    description = Column(Text, nullable=False)

    sensors = relationship("Sensor", back_populates="sensor_type", lazy="joined")

class Sensor(Base):
    __tablename__ = "sensor"

    sensor_id = Column(Integer, primary_key=True, autoincrement=True)
    plc_id = Column(Integer, ForeignKey("plc.plc_id", ondelete="SET NULL"))
    sensor_type_id = Column(Integer, ForeignKey("sensor_type.sensor_type_id"), default=1)
    tag_address = Column(Text)
    name = Column(Text, nullable=False)
    location = Column(Text)
    unit = Column(Text, default="°C")
    calibration_offset = Column(Numeric(6, 3), default=0)
    active = Column(Boolean, default=True)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

    # 🔹 Relaciones
    plc = relationship("PLC", back_populates="sensors", lazy="joined")  
    sensor_type = relationship("SensorType", back_populates="sensors", lazy="joined")
    readings = relationship("EnvironmentReading", back_populates="sensor", cascade="all, delete", lazy="joined")


# =====================================================
#   LECTURAS AMBIENTALES
# =====================================================

class EnvironmentReading(Base):
    __tablename__ = "environment_reading"

    env_reading_id = Column(Integer, primary_key=True, autoincrement=True)
    sensor_id = Column(Integer, ForeignKey("sensor.sensor_id", ondelete="CASCADE"), nullable=False)
    measured_at = Column(TIMESTAMP(timezone=True), nullable=False)
    temperature = Column(Numeric(7, 3))
    humidity = Column(Numeric(7, 3))
    dew_point = Column(Numeric(7, 3))
    quality = Column(SmallInteger, default=0)
    raw_value = Column(JSONB)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

    sensor = relationship("Sensor", back_populates="readings", lazy="joined")

    __table_args__ = (
        Index("idx_env_sensor_time", "sensor_id", "measured_at", postgresql_using="btree"),
        Index("idx_env_time", "measured_at", postgresql_using="btree"),
    )

# =====================================================
#   LOGS DEL SISTEMA
# =====================================================

class SystemLog(Base):
    __tablename__ = "system_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    timestamp = Column(TIMESTAMP(timezone=True), nullable=False, server_default=func.now())
    level = Column(String(20), nullable=False)  # INFO, WARNING, ERROR, DEBUG
    module = Column(String(50), nullable=False)  # AUTH, CLIMATE, SENSORS, API, USERS, SYSTEM, PLC, MOTORS
    message = Column(Text, nullable=False)
    user = Column(String(255), nullable=True)  # Usuario relacionado (puede ser null para eventos del sistema)
    ip = Column(String(45), nullable=True)  # IPv6 puede tener hasta 45 caracteres
    
    # Metadata adicional
    details = Column(JSONB, nullable=True)  # Para datos adicionales en formato JSON
    
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now(), nullable=False)

    def __repr__(self):
        return f"<SystemLog {self.level} {self.module} {self.timestamp}>"

    __table_args__ = (
        Index("idx_system_logs_timestamp", "timestamp", postgresql_using="btree"),
        Index("idx_system_logs_level", "level", postgresql_using="btree"),
        Index("idx_system_logs_module", "module", postgresql_using="btree"),
    )





# En app/models.py - Añadir después de SystemLog
class ReportHistory(Base):
    __tablename__ = "report_history"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"))
    report_type = Column(String(50), nullable=False)  # 'weather', 'alerts', 'executive', etc.
    report_name = Column(String(255), nullable=False)
    icon = Column(String(10))  # Emoji/icono
    filename = Column(String(255))
    generated_at = Column(TIMESTAMP(timezone=True), nullable=False, server_default=func.now())
    
    # Relación con usuario
    user = relationship("User", backref="report_history", lazy="joined")
    
    def __repr__(self):
        return f"<ReportHistory {self.report_type} {self.generated_at}>"

    __table_args__ = (
        Index("idx_report_history_user", "user_id", postgresql_using="btree"),
        Index("idx_report_history_type", "report_type", postgresql_using="btree"),
        Index("idx_report_history_date", "generated_at", postgresql_using="btree"),
    )