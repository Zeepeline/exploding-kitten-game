export function getCardImage(type: string) {
  if (type === 'ExplodingKitten') return '/cards/exploding_kitten.jpg';
  if (type === 'Defuse') return '/cards/defuse.jpg';
  if (type === 'Attack') return '/cards/attack.jpg';
  if (type === 'Skip') return '/cards/skip.jpg';
  if (type === 'Favor') return '/cards/favor.jpg';
  if (type === 'Shuffle') return '/cards/shuffle.jpg';
  if (type === 'SeeTheFuture') return '/cards/see_the_future.jpg';
  if (type === 'Reverse') return '/cards/reverse_go_back_in_time_and_steal_a_pregnant_dinosaur.jpg';
  if (type === 'TargetedAttack') return '/cards/targeted_attack_2x_deploy_the_groin_kicking_panda_bear.jpg';
  if (type === 'PersonalAttack') return '/cards/personal_attack_finally_throw_up_all_the_crayons_you_ate_when_you_were_a_kid.jpg';
  if (type === 'SuperSkip') return '/cards/super_skip_hitch_a_ride_on_a_corgihorse.jpg';
  if (type === 'DrawFromTheBottom') return '/cards/draw_from_the_bottom_take_a_big_bite_of_your_coward_sandwich.jpg';
  if (type === 'SwapTopAndBottom') return '/cards/swap_top_and_bottom.jpg';
  if (type === 'Nope') return '/cards/nope_a_jackanope_bounds_into_the_room.jpg';
  if (type === 'AlterTheFuture') return '/cards/alter_the_future_cat_wizard.jpg';
  if (type === 'GarbageCollection') return '/cards/garbage_collection.jpg';
  if (type === 'CatomicBomb') return '/cards/catomic_bomb.jpg';
  if (type === 'FeralCat') return '/cards/cat_card_1.jpg'; // Using the alternative cat card
  
  if (type === 'ImplodingKitten') return '/cards/imploding_kitten.jpg';
  if (type === 'StreakingKitten') return '/cards/streaking_kitten.jpg';
  if (type === 'CurseOfTheCatButt') return '/cards/curse_of_the_cat_butt.jpg';
  if (type === 'Mark') return '/cards/mark.jpg';
  
  if (type === 'Clone') return '/cards/clone_find_a_pair_of_nosfera_twos.jpg';
  if (type === 'ShareTheFuture') return '/cards/share_the_future_listen_to_the_words_of_an_emo_emu.jpg';
  if (type === 'DigDeeper') return '/cards/dig_deeper_get_more_than_you_bargained_for.jpg';
  if (type === 'Bury') return '/cards/bury_bury_something_that_probably_shouldnt_be_buried.jpg';
  if (type === 'BarkingKitten') return '/cards/barking_kitten_dog_house_new.jpg';

  if (type === 'Tacocat') return '/cards/tacocat.jpg';
  if (type === 'Cattermelon') return '/cards/cattermelon.png';
  if (type === 'RainbowRalphingCat') return '/cards/rainbow_ralphing_cat.png';
  if (type === 'HairyPotatoCat') return '/cards/hairy_potato_cat.png';

  // Semua Cat Cards (Tacocat, Cattermelon, dll) dan tipe kartu default lainnya
  return '/cards/cat_card.jpg';
}
