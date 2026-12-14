export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ message: 'Revisa los datos ingresados', errors: result.error.flatten().fieldErrors });
  }
  req.body = result.data;
  return next();
};

export const errorHandler = (err, _req, res, _next) => {
  if (err.name === 'MulterError') {
    return res.status(400).json({ message: err.code === 'LIMIT_FILE_SIZE' ? 'La imagen supera los 3 MB' : 'No se pudo subir la imagen' });
  }
  if (!err.status) console.error(err);
  res.status(err.status ?? 500).json({ message: err.status ? err.message : 'Error interno del servidor' });
};
