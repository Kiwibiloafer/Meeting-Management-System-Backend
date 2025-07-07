-- CreateEnum
CREATE TYPE "MeetingStatus" AS ENUM ('confirmed', 'unconfirmed', 'canceled');

-- CreateEnum
CREATE TYPE "RoomStatus" AS ENUM ('available', 'unavailable');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('active', 'inactive');

-- CreateTable
CREATE TABLE "departments" (
    "id_department" SERIAL NOT NULL,
    "name" VARCHAR(100),
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "departments_pkey" PRIMARY KEY ("id_department")
);

-- CreateTable
CREATE TABLE "detail_permission" (
    "id_detail_permission" SERIAL NOT NULL,
    "detail" VARCHAR(50) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "detail_permission_pkey" PRIMARY KEY ("id_detail_permission")
);

-- CreateTable
CREATE TABLE "facilities" (
    "id_facilities" SERIAL NOT NULL,
    "name" VARCHAR(100),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "facilities_pkey" PRIMARY KEY ("id_facilities")
);

-- CreateTable
CREATE TABLE "images" (
    "id_images" SERIAL NOT NULL,
    "path" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "images_pkey" PRIMARY KEY ("id_images")
);

-- CreateTable
CREATE TABLE "location" (
    "id_location" SERIAL NOT NULL,
    "location" VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "location_pkey" PRIMARY KEY ("id_location")
);

-- CreateTable
CREATE TABLE "menu" (
    "id_menu" SERIAL NOT NULL,
    "menu" VARCHAR(100) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "menu_pkey" PRIMARY KEY ("id_menu")
);

-- CreateTable
CREATE TABLE "roles" (
    "id_role" SERIAL NOT NULL,
    "role_name" VARCHAR(50) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id_role")
);

-- CreateTable
CREATE TABLE "users" (
    "id_user" SERIAL NOT NULL,
    "id_department" INTEGER,
    "id_role" INTEGER,
    "name" VARCHAR(100),
    "nipp" INTEGER,
    "email" VARCHAR(100),
    "password" VARCHAR(100),
    "phone" VARCHAR(20),
    "status" "UserStatus",
    "last_login" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id_user")
);

-- CreateTable
CREATE TABLE "rooms" (
    "id_room" SERIAL NOT NULL,
    "id_facilities" TEXT,
    "name" VARCHAR(100),
    "capacity" INTEGER,
    "status" "RoomStatus",
    "id_location" INTEGER,
    "id_images" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rooms_pkey" PRIMARY KEY ("id_room")
);

-- CreateTable
CREATE TABLE "meetings" (
    "id_meeting" SERIAL NOT NULL,
    "id_user" INTEGER,
    "id_room" INTEGER,
    "title" VARCHAR(200),
    "description" TEXT,
    "start_datetime" TIMESTAMP(3),
    "end_datetime" TIMESTAMP(3),
    "status" "MeetingStatus",
    "participants" INTEGER,
    "external" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "meetings_pkey" PRIMARY KEY ("id_meeting")
);

-- CreateTable
CREATE TABLE "permission" (
    "id_permission" SERIAL NOT NULL,
    "id_menu" INTEGER,
    "id_role" INTEGER,
    "add_data" BOOLEAN NOT NULL DEFAULT false,
    "view_data" INTEGER,
    "modify_data" INTEGER,
    "remove_data" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "permission_pkey" PRIMARY KEY ("id_permission")
);

-- CreateIndex
CREATE UNIQUE INDEX "roles_role_name_key" ON "roles"("role_name");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_id_department_fkey" FOREIGN KEY ("id_department") REFERENCES "departments"("id_department") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_id_role_fkey" FOREIGN KEY ("id_role") REFERENCES "roles"("id_role") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rooms" ADD CONSTRAINT "rooms_id_location_fkey" FOREIGN KEY ("id_location") REFERENCES "location"("id_location") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meetings" ADD CONSTRAINT "meetings_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "users"("id_user") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meetings" ADD CONSTRAINT "meetings_id_room_fkey" FOREIGN KEY ("id_room") REFERENCES "rooms"("id_room") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "permission" ADD CONSTRAINT "permission_id_menu_fkey" FOREIGN KEY ("id_menu") REFERENCES "menu"("id_menu") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "permission" ADD CONSTRAINT "permission_id_role_fkey" FOREIGN KEY ("id_role") REFERENCES "roles"("id_role") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "permission" ADD CONSTRAINT "permission_view_data_fkey" FOREIGN KEY ("view_data") REFERENCES "detail_permission"("id_detail_permission") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "permission" ADD CONSTRAINT "permission_modify_data_fkey" FOREIGN KEY ("modify_data") REFERENCES "detail_permission"("id_detail_permission") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "permission" ADD CONSTRAINT "permission_remove_data_fkey" FOREIGN KEY ("remove_data") REFERENCES "detail_permission"("id_detail_permission") ON DELETE SET NULL ON UPDATE CASCADE;
