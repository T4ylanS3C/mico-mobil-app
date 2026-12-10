import { istek } from "./client";
import type { UstaGenelBakis } from "./tipler";

export const ustaGenelBakis = () => istek<UstaGenelBakis>("/api/overview/technician");
