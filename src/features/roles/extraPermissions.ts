export const extraPermissionOptions = [
  {
    key: 'cycles:view-all',
    label: 'Ver todas las reposiciones',
    hint: 'Sin este permiso solo ve las reposiciones de los tratamientos de los que es responsable.',
  },
  {
    key: 'treatments:change-responsible',
    label: 'Modificar Responsable',
    hint: 'Sin este permiso no puede cambiar el responsable de un tratamiento ya creado.',
  },
] as const

export type ExtraPermissionKey = (typeof extraPermissionOptions)[number]['key']
