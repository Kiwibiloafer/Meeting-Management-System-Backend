-- AlterTable
ALTER TABLE "users" ADD COLUMN     "id_images" INTEGER;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_id_images_fkey" FOREIGN KEY ("id_images") REFERENCES "images"("id_images") ON DELETE SET NULL ON UPDATE CASCADE;
