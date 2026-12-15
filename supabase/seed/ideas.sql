-- Baby Ideas: the first play ideas, loaded as DRAFT. The live app shows only approved ideas.
-- Safe to run again: it updates the text but never changes an idea's status, so approving one stays approved.
-- To approve an idea after your safety check:  update public.ideas set status = 'approved' where slug = 'pots-and-spoon-band';
-- Source of truth: ideas.json in this folder. Run in the Supabase SQL editor after the migrations.

insert into public.ideas (slug, title, time_label, objects_title, objects, steps, illustration, why, toy_tip, working_on, next_try, min_age_months, max_age_months, required_skills, status)
values
  ('pots-and-spoon-band', 'Pots and spoon band', '5 minutes · no setup', 'Grab from the kitchen', array['1 pot or plastic bowl', '1 wooden spoon', '1 lid']::text[], '[{"text":"Sit {name} on the floor with the pot in front.","image":"/illustrations/pots-1.svg","alt":"Drawing: a baby sits on the floor with a pot in front"},{"text":"Bang the pot slowly twice, then hand over the spoon.","image":"/illustrations/pots-2.svg","alt":"Drawing: you bang the pot slowly twice with the spoon while the baby watches"},{"text":"Wait. Copy whatever sound {name} makes.","image":"/illustrations/pots-3.svg","alt":"Drawing: the baby bangs the pot with the spoon and you copy the sound"}]'::jsonb, null, '{name} sits alone and bangs, so this is a good time to learn that actions make sounds. Stay close while {name} plays.', null, 'Banging and dropping things to see what happens. This is how babies learn that their actions cause sounds. Every baby gets there in their own order, so there is nothing to score.', 'Two things that make different sounds, such as a pot and a cardboard box.', 6, 12, array['sits-alone']::text[], 'draft'),
  ('towel-treasure', 'Towel treasure', '3 minutes · no setup', 'Grab from the house', array['1 tea towel', 'A favourite soft toy or a clean sock']::text[], '[{"text":"Show {name} the toy, then cover it half way with the towel.","image":"/illustrations/towel-1.svg","alt":"Drawing: a soft toy half covered by a tea towel"},{"text":"Let {name} pull the towel off and find it.","image":"/illustrations/towel-2.svg","alt":"Drawing: the baby pulls the towel off the toy"},{"text":"Cover it fully once {name} gets it. Cheer when the toy is found.","image":"/illustrations/towel-3.svg","alt":"Drawing: the toy is fully hidden under the towel and the baby wonders where it is"}]'::jsonb, null, 'Finding a hidden toy helps {name} learn that things are still there when out of sight. Stay close while {name} plays.', 'Stacking cups. {name} could bang them, grab them and drop them.', 'Finding things that are hidden. This is how babies learn that things still exist when they cannot see them. Every baby gets there in their own order, so there is nothing to score.', 'Hide the toy under one of two towels and see which one {name} lifts.', 6, 12, '{}'::text[], 'draft')
on conflict (slug) do update set
  title = excluded.title,
  time_label = excluded.time_label,
  objects_title = excluded.objects_title,
  objects = excluded.objects,
  steps = excluded.steps,
  illustration = excluded.illustration,
  why = excluded.why,
  toy_tip = excluded.toy_tip,
  working_on = excluded.working_on,
  next_try = excluded.next_try,
  min_age_months = excluded.min_age_months,
  max_age_months = excluded.max_age_months,
  required_skills = excluded.required_skills;
