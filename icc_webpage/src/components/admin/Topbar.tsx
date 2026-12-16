"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface TopbarConfig {
  breadcrumb: string;
  titulo: string;
  placeholderBusqueda: string;
  textoBotonPrimario: string;
  hrefBotonPrimario: string;
}

const CONFIG_POR_RUTA: Record<string, TopbarConfig> = {
  "/admin": {
    breadcrumb: "ICC · UNICAH / PANEL DE ADMINISTRADOR",
    titulo: "Resumen General",
    placeholderBusqueda: "Buscar sección o entrada...",
    textoBotonPrimario: "+ Nueva noticia",
    hrefBotonPrimario: "/admin/noticias",
  },
  "/admin/hero": {
    breadcrumb: "ICC · UNICAH / GESTIÓN DE PÁGINA / INICIO",
    titulo: "Editor de Hero, Quiénes Somos y Cifras Clave",
    placeholderBusqueda: "Buscar sección o entrada...",
    textoBotonPrimario: "Resumen general",
    hrefBotonPrimario: "/admin",
  },
  "/admin/noticias": {
    breadcrumb: "ICC · UNICAH / ACTUALIDAD ICC",
    titulo: "Gestión de Noticias y Próximos Eventos",
    placeholderBusqueda: "Buscar sección o entrada...",
    textoBotonPrimario: "+ Nueva noticia",
    hrefBotonPrimario: "/admin/noticias",
  },
  "/admin/docentes": {
    breadcrumb: "ICC · UNICAH / ACTUALIDAD ICC",
    titulo: "Gestión de Docentes y Plan de Estudios",
    placeholderBusqueda: "Buscar sección o entrada...",
    textoBotonPrimario: "+ Agregar Docente",
    hrefBotonPrimario: "/admin/docentes?nuevo=1",
  },
  "/admin/areas": {
    breadcrumb: "ICC · UNICAH / ESTRUCTURA ACADÉMICA",
    titulo: "Gestión de Áreas, Laboratorios y Aliados de Vinculación",
    placeholderBusqueda: "Buscar sección o entrada...",
    textoBotonPrimario: "+ Agregar área",
    hrefBotonPrimario: "/admin/areas",
  },
  "/admin/asociacion": {
    breadcrumb: "ICC · UNICAH / VIDA ESTUDIANTIL",
    titulo: "Gestión de Asociación Estudiantil (AEICC)",
    placeholderBusqueda: "Buscar integrante o cargo...",
    textoBotonPrimario: "+ Agregar Integrante",
    hrefBotonPrimario: "/admin/asociacion?nuevo=1",
  },
  "/admin/usuarios": {
    breadcrumb: "ICC · UNICAH / ADMINISTRACIÓN",
    titulo: "Usuarios y Accesos",
    placeholderBusqueda: "Buscar usuario o correo...",
    textoBotonPrimario: "+ Invitar usuario",
    hrefBotonPrimario: "/admin/usuarios",
  },
};

interface TopbarProps {
  menuAbierto: boolean;
  onAbrirMenu: () => void;
}

export default function Topbar({ menuAbierto, onAbrirMenu }: TopbarProps) {
  const pathname = usePathname();
  const config = CONFIG_POR_RUTA[pathname] ?? CONFIG_POR_RUTA["/admin"];

  return (
    <header className="adm-topbar">
      <div className="adm-topbar-left">
        <button
          type="button"
          id="adm-menu-toggle"
          className="adm-menu-toggle"
          aria-label="Abrir menú"
          aria-controls="adm-sidebar"
          aria-expanded={menuAbierto}
          onClick={onAbrirMenu}
        >
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M3 5.5H17M3 10H17M3 14.5H17"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <h1 className="adm-topbar-title">{config.titulo}</h1>
      </div>

      <div className="adm-topbar-right">
        <div className="adm-search-box">
          <svg viewBox="0 0 18 18" fill="none" className="adm-search-icon">
            <circle
              cx="8"
              cy="8"
              r="5.2"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M12 12L15.5 15.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <input
            type="search"
            placeholder={config.placeholderBusqueda}
            className="adm-search-input"
          />
        </div>

        <Link href="/" className="adm-btn-secondary adm-topbar-btn adm-topbar-btn-publica">
          Ver página pública
        </Link>

        <Link
          href={config.hrefBotonPrimario}
          className="btn-amarillo adm-topbar-btn-primary"
        >
          {config.textoBotonPrimario}
        </Link>
      </div>
    </header>
  );
}
