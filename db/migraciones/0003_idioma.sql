-- Nulo mientras la persona no elija: rige el idioma de su navegador.
alter table participantes add column idioma text check (idioma in ('es', 'pt', 'en'));
