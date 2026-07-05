
CREATE POLICY "public read portfolio storage" ON storage.objects FOR SELECT USING (bucket_id = 'portfolio');
CREATE POLICY "admin upload portfolio storage" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'portfolio' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admin update portfolio storage" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'portfolio' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admin delete portfolio storage" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'portfolio' AND public.has_role(auth.uid(), 'admin'));
