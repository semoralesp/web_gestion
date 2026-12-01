"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Barra from "@/components/barra";

export default function ProteccionSesion({
    children
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const [rutaAutorizada, setRutaAutorizada] = useState("");
    useEffect(() => {
        if (pathname === "/login") {
            setRutaAutorizada("");
            return;
        }
        const usuario = sessionStorage.getItem("usuario_actual");
        const autorizacion = sessionStorage.getItem("auth_basic");
        if (!usuario || !autorizacion) {
            setRutaAutorizada("");
            router.replace("/login");
            return;
        }
        try {
            const datos = JSON.parse(usuario);
            const rutaAdmin =
                pathname.startsWith("/admin") ||
                pathname.startsWith("/empleados");

            if (rutaAdmin && datos.admin !== true) {
                setRutaAutorizada("");
                router.replace("/asistencia");
                return;
            }
            setRutaAutorizada(pathname);
        } catch {
            sessionStorage.removeItem("usuario_actual");
            sessionStorage.removeItem("auth_basic");
            setRutaAutorizada("");
            router.replace("/login");
        }
    }, [pathname, router]);
    if (pathname === "/login") {
        return <>{children}</>;
    }
    if (rutaAutorizada !== pathname) {
        return null;
    }
    return (
        <>
            <Barra />
            {children}
        </>
    );
}