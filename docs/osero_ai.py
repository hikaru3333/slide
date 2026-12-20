import random
import copy
import math
import json
import time # 対戦時のsleep用

# --- 1. OthelloGame クラス (変更なし) ---
class OthelloGame:
    def __init__(self):
        self.board = [[0 for _ in range(8)] for _ in range(8)]
        self.board[3][3] = 2  # 白
        self.board[3][4] = 1  # 黒
        self.board[4][3] = 1  # 黒
        self.board[4][4] = 2  # 白

        self.current_player = 1  # 1:黒, 2:白
        self.game_over = False
        self.pass_count = 0

    def print_board(self):
        print("  0 1 2 3 4 5 6 7")
        for r in range(8):
            print(f"{r} ", end="")
            for c in range(8):
                if self.board[r][c] == 0:
                    print("- ", end="")
                elif self.board[r][c] == 1:
                    print("B ", end="")  # 黒 (Black)
                else:
                    print("W ", end="")  # 白 (White)
            print()

    def _is_valid_coord(self, r, c):
        return 0 <= r < 8 and 0 <= c < 8

    def _get_flipped_stones(self, r, c, player):
        if not self._is_valid_coord(r, c) or self.board[r][c] != 0:
            return []

        opponent = 3 - player
        flipped_stones = []
        directions = [
            (-1, -1), (-1, 0), (-1, 1),
            (0, -1),           (0, 1),
            (1, -1), (1, 0), (1, 1)
        ]

        for dr, dc in directions:
            current_flipped = []
            for i in range(1, 8):
                nr, nc = r + dr * i, c + dc * i
                if not self._is_valid_coord(nr, nc) or self.board[nr][nc] == 0:
                    current_flipped = []
                    break
                if self.board[nr][nc] == opponent:
                    current_flipped.append((nr, nc))
                elif self.board[nr][nc] == player:
                    flipped_stones.extend(current_flipped)
                    break
                else:
                    break
        return flipped_stones

    def get_valid_moves(self, player):
        valid_moves = []
        for r in range(8):
            for c in range(8):
                if self._get_flipped_stones(r, c, player):
                    valid_moves.append((r, c))
        return valid_moves

    def apply_move(self, r, c, player):
        new_board = copy.deepcopy(self.board)
        flipped = self._get_flipped_stones(r, c, player)
        if not flipped:
            return None
        new_board[r][c] = player
        for fr, fc in flipped:
            new_board[fr][fc] = player
        return new_board

    def get_score(self, board=None):
        target_board = board if board is not None else self.board
        black_stones = sum(row.count(1) for row in target_board)
        white_stones = sum(row.count(2) for row in target_board)
        return black_stones, white_stones

    def check_game_end(self, board, player):
        game_copy = OthelloGame()
        game_copy.board = copy.deepcopy(board)

        player1_has_moves = bool(game_copy.get_valid_moves(1))
        player2_has_moves = bool(game_copy.get_valid_moves(2))

        if not player1_has_moves and not player2_has_moves:
            return True, "両者パス"

        if not bool(game_copy.get_valid_moves(player)):
            game_copy.current_player = 3 - player
            if not bool(game_copy.get_valid_moves(game_copy.current_player)):
                 return True, "連続パス"
            return False, "一方パス"

        return False, "続行"


# --- 2. AIの評価関数 (変更なし) ---
def evaluate_board(board, player_id, parameters):
    opponent_id = 3 - player_id
    score = 0

    my_stones = sum(row.count(player_id) for row in board)
    opponent_stones = sum(row.count(opponent_id) for row in board)
    score += parameters.get('p_stone_count', 1.0) * (my_stones - opponent_stones)

    corners = [(0, 0), (0, 7), (7, 0), (7, 7)]
    for r, c in corners:
        if board[r][c] == player_id:
            score += parameters.get('p_corner_control', 10.0)
        elif board[r][c] == opponent_id:
            score -= parameters.get('p_corner_control', 10.0)

    edges = set()
    for i in range(1, 7):
        edges.add((0, i))
        edges.add((7, i))
        edges.add((i, 0))
        edges.add((i, 7))

    for r, c in edges:
        if board[r][c] == player_id:
            score += parameters.get('p_edge_control', 2.0)
        elif board[r][c] == opponent_id:
            score -= parameters.get('p_edge_control', 2.0)

    c_squares = [(1,1),(1,6),(6,1),(6,6)]
    x_squares = [(0,1),(1,0),(0,6),(1,7),(6,0),(7,1),(6,7),(7,6)]

    for r, c in c_squares:
        if board[r][c] == player_id:
            score -= parameters.get('p_c_square_penalty', 8.0)
        elif board[r][c] == opponent_id:
            score += parameters.get('p_c_square_penalty', 8.0)

    for r, c in x_squares:
        if board[r][c] == player_id:
            score -= parameters.get('p_x_square_penalty', 5.0)
        elif board[r][c] == opponent_id:
            score += parameters.get('p_x_square_penalty', 5.0)

    temp_game = OthelloGame()
    temp_game.board = copy.deepcopy(board)

    my_mobility = len(temp_game.get_valid_moves(player_id))
    opponent_mobility = len(temp_game.get_valid_moves(opponent_id))
    score += parameters.get('p_mobility', 0.5) * (my_mobility - opponent_mobility)

    return score


# --- 3. OthelloAI クラス (変更なし) ---
class OthelloAI:
    def __init__(self, parameters, id=None):
        self.parameters = parameters
        self.id = id if id is not None else random.randint(1000, 9999)

    def get_best_move(self, game_state, player_id, depth):
        valid_moves = game_state.get_valid_moves(player_id)
        if not valid_moves:
            return None

        best_score = -math.inf
        best_move = None
        alpha = -math.inf
        beta = math.inf

        for move in valid_moves:
            r, c = move
            new_board = game_state.apply_move(r, c, player_id)
            if new_board is None:
                continue

            score = self._minimax(new_board, depth - 1, False, player_id, alpha, beta)

            if score > best_score:
                best_score = score
                best_move = move

            alpha = max(alpha, best_score)
            if beta <= alpha:
                break
        return best_move

    def _minimax(self, board, depth, maximizing_player, current_player, alpha, beta):
        game_instance = OthelloGame()
        game_instance.board = board

        is_game_end, _ = game_instance.check_game_end(board, current_player)
        if is_game_end:
            black_score, white_score = game_instance.get_score(board)
            if black_score > white_score:
                return 1000000 if current_player == 1 else -1000000
            elif white_score > black_score:
                return 1000000 if current_player == 2 else -1000000
            else:
                return 0

        if depth == 0:
            return evaluate_board(board, current_player, self.parameters)

        valid_moves = game_instance.get_valid_moves(current_player)

        if not valid_moves:
            return self._minimax(board, depth - 1, not maximizing_player, 3 - current_player, alpha, beta)


        if maximizing_player:
            max_eval = -math.inf
            for move in valid_moves:
                r, c = move
                new_board = game_instance.apply_move(r, c, current_player)
                eval = self._minimax(new_board, depth - 1, False, 3 - current_player, alpha, beta)
                max_eval = max(max_eval, eval)
                alpha = max(alpha, eval)
                if beta <= alpha:
                    break
            return max_eval
        else:
            min_eval = math.inf
            for move in valid_moves:
                r, c = move
                new_board = game_instance.apply_move(r, c, current_player)
                eval = self._minimax(new_board, depth - 1, True, 3 - current_player, alpha, beta)
                min_eval = min(min_eval, eval)
                beta = min(beta, eval)
                if beta <= alpha:
                    break
            return min_eval

# --- 4. 遺伝的アルゴリズム トレーナー (初期値設定ロジックを追加) ---
class GeneticAlgorithmTrainer:
    def __init__(self, num_population=10, generations=50, mutation_rate=0.1, minimax_depth=3, initial_params=None):
        self.num_population = num_population
        self.generations = generations
        self.mutation_rate = mutation_rate
        self.minimax_depth = minimax_depth
        self.initial_params = initial_params # 新しく追加した引数
        self.population = []
        self.parameter_keys = [
            'p_stone_count', 'p_corner_control', 'p_edge_control',
            'p_c_square_penalty', 'p_x_square_penalty', 'p_mobility'
        ]
        self.param_ranges = {
            'p_stone_count': (-5.0, 5.0, 0.5),
            'p_corner_control': (5.0, 20.0, 1.0),
            'p_edge_control': (0.5, 5.0, 0.2),
            'p_c_square_penalty': (-10.0, -5.0, 0.5),
            'p_x_square_penalty': (-8.0, -2.0, 0.5),
            'p_mobility': (-2.0, 2.0, 0.2)
        }

    def _initialize_population(self):
        """
        初期のAI個体群を生成する。
        もし initial_params が指定されていれば、そのAIを1体含める。
        残りはランダムに生成する。
        """
        self.population = []
        if self.initial_params:
            # 既存のAIを1体（または複数体）含める
            self.population.append(OthelloAI(copy.deepcopy(self.initial_params), id="InitialAI"))
            print("既存のAIパラメータを初期集団に含めました。")
        
        # 残りの個体をランダムに生成
        num_random_ais = self.num_population - len(self.population)
        for i in range(num_random_ais):
            params = {}
            for key in self.parameter_keys:
                min_val, max_val, _ = self.param_ranges[key]
                params[key] = random.uniform(min_val, max_val)
            self.population.append(OthelloAI(params, id=f"AI-Rand-{i}"))
        
        # 念のため、初期集団をシャッフル
        random.shuffle(self.population)


    def _evaluate_population(self):
        fitness_scores = {ai.id: {'wins': 0, 'score_diff': 0, 'matches': 0} for ai in self.population}
        
        for i in range(self.num_population):
            for j in range(i + 1, self.num_population):
                ai1 = self.population[i]
                ai2 = self.population[j]

                # AI1 vs AI2 (AI1が黒)
                winner_id, score_diff = self._conduct_match(ai1, ai2, 1, self.minimax_depth)
                if winner_id == ai1.id: fitness_scores[ai1.id]['wins'] += 1
                elif winner_id == ai2.id: fitness_scores[ai2.id]['wins'] += 1
                fitness_scores[ai1.id]['score_diff'] += score_diff
                fitness_scores[ai2.id]['score_diff'] -= score_diff
                fitness_scores[ai1.id]['matches'] += 1
                fitness_scores[ai2.id]['matches'] += 1

                # AI2 vs AI1 (AI2が黒) - 公平性を保つため、色を入れ替えてもう一度対戦
                winner_id, score_diff = self._conduct_match(ai2, ai1, 1, self.minimax_depth)
                if winner_id == ai2.id: fitness_scores[ai2.id]['wins'] += 1
                elif winner_id == ai1.id: fitness_scores[ai1.id]['wins'] += 1
                fitness_scores[ai2.id]['score_diff'] += score_diff
                fitness_scores[ai1.id]['score_diff'] -= score_diff
                fitness_scores[ai1.id]['matches'] += 1
                fitness_scores[ai2.id]['matches'] += 1

        for ai_id, data in fitness_scores.items():
            if data['matches'] > 0:
                data['fitness'] = data['wins'] / data['matches'] * 100 + data['score_diff'] * 0.1
            else:
                data['fitness'] = 0

        for ai in self.population:
            ai.fitness = fitness_scores[ai.id]['fitness']

        self.population.sort(key=lambda ai: ai.fitness, reverse=True)
        return self.population

    def _conduct_match(self, ai1, ai2, starting_player, minimax_depth):
        game = OthelloGame()
        game.current_player = starting_player

        ai_map = {1: ai1, 2: ai2}

        pass_count = 0
        while True:
            is_game_end, end_reason = game.check_game_end(game.board, game.current_player)
            if is_game_end:
                break

            current_ai = ai_map[game.current_player]
            valid_moves = game.get_valid_moves(game.current_player)

            if not valid_moves:
                pass_count += 1
                if pass_count >= 2:
                    break
                game.current_player = 3 - game.current_player
                continue
            else:
                pass_count = 0

            move = current_ai.get_best_move(game, game.current_player, minimax_depth)
            
            if move is None:
                break

            r, c = move
            game.board = game.apply_move(r, c, game.current_player)
            
            game.current_player = 3 - game.current_player

        black_stones, white_stones = game.get_score()
        score_diff = black_stones - white_stones

        winner_id = None
        if black_stones > white_stones:
            winner_id = ai1.id if starting_player == 1 else ai2.id
        elif white_stones > black_stones:
            winner_id = ai2.id if starting_player == 1 else ai1.id
        
        if starting_player == 2:
            score_diff *= -1

        return winner_id, score_diff

    def _select_parents(self, sorted_population):
        total_fitness = sum(ai.fitness for ai in sorted_population if ai.fitness > 0)
        if total_fitness == 0:
            return random.sample(sorted_population, 2)

        parent1 = random.choices(sorted_population, weights=[ai.fitness if ai.fitness > 0 else 0 for ai in sorted_population], k=1)[0]
        parent2 = random.choices(sorted_population, weights=[ai.fitness if ai.fitness > 0 else 0 for ai in sorted_population], k=1)[0]
        
        return parent1, parent2

    def _crossover(self, parent1, parent2):
        child_params = {}
        crossover_point = random.randint(1, len(self.parameter_keys) - 1)
        
        for i, key in enumerate(self.parameter_keys):
            if i < crossover_point:
                child_params[key] = parent1.parameters[key]
            else:
                child_params[key] = parent2.parameters[key]
        return OthelloAI(child_params)

    def _mutate(self, ai):
        for key in self.parameter_keys:
            if random.random() < self.mutation_rate:
                min_val, max_val, mutate_step = self.param_ranges[key]
                ai.parameters[key] += random.uniform(-mutate_step, mutate_step)
                ai.parameters[key] = max(min_val, min(max_val, ai.parameters[key]))
        return ai

    def train(self):
        self._initialize_population()
        print(f"初期集団 {len(self.population)} 体を生成しました。")

        best_ai_overall = None
        highest_fitness = -math.inf

        for generation in range(self.generations):
            start_time = time.time() # 世代開始時間
            print(f"\n--- 世代 {generation + 1}/{self.generations} ---")
            sorted_population = self._evaluate_population()

            current_best_ai = sorted_population[0]
            print(f"現在の最高フィットネス: {current_best_ai.fitness:.2f} (AI ID: {current_best_ai.id})")
            print(f"  パラメータ: {current_best_ai.parameters}")

            if current_best_ai.fitness > highest_fitness:
                highest_fitness = current_best_ai.fitness
                best_ai_overall = copy.deepcopy(current_best_ai)

            new_population = []
            elite_count = max(1, int(self.num_population * 0.1))
            new_population.extend(sorted_population[:elite_count])

            while len(new_population) < self.num_population:
                parent1, parent2 = self._select_parents(sorted_population)
                child = self._crossover(parent1, parent2)
                child = self._mutate(child)
                child.id = f"AI-G{generation+1}-{len(new_population)}"
                new_population.append(child)
            
            self.population = new_population
            end_time = time.time() # 世代終了時間
            print(f"世代 {generation + 1} 完了。所要時間: {end_time - start_time:.2f} 秒")


        print("\n--- 学習終了 ---")
        if best_ai_overall:
            print(f"最終的な最強AI (ID: {best_ai_overall.id})")
            print(f"  フィットネス: {best_ai_overall.fitness:.2f}")
            print(f"  パラメータ: {best_ai_overall.parameters}")
            return best_ai_overall
        else:
            print("最強AIを見つけられませんでした。")
            return None


# --- 保存・読み込み関数 (変更なし) ---
def save_ai_parameters(parameters, filename="best_othello_ai.json"):
    """AIのパラメータをJSONファイルに保存する"""
    try:
        with open(filename, 'w') as f:
            json.dump(parameters, f, indent=4)
        print(f"AIパラメータを '{filename}' に保存しました。")
    except IOError as e:
        print(f"ファイルの保存中にエラーが発生しました: {e}")

def load_ai_parameters(filename="best_othello_ai.json"):
    """JSONファイルからAIのパラメータを読み込む"""
    try:
        with open(filename, 'r') as f:
            parameters = json.load(f)
        print(f"AIパラメータを '{filename}' から読み込みました。")
        return parameters
    except FileNotFoundError:
        print(f"エラー: ファイル '{filename}' が見つかりません。")
        return None
    except json.JSONDecodeError:
        print(f"エラー: '{filename}' は有効なJSONファイルではありません。")
        return None
    except IOError as e:
        print(f"ファイルの読み込み中にエラーが発生しました: {e}")
        return None


# --- 実行部分 ---
if __name__ == "__main__":
    # モード選択
    MODE = input("モードを選択してください (train: 学習, play: 対戦): ").strip().lower()
    
    # 学習済みAIパラメータファイル名
    AI_PARAMS_FILENAME = "json/5-5-3.json"

    if MODE == 'train':
        # 学習設定
        NUM_POPULATION = 5     # 各世代のAIの数
        GENERATIONS = 5        # 世代数
        MUTATION_RATE = 0.1     # 突然変異率
        MINIMAX_DEPTH = 3       # ミニマックス探索の深さ (計算コストに注意)

        # 既存の学習済みパラメータを読み込むか尋ねる
        load_prev_params = input("以前の学習済みAIパラメータを初期値として使用しますか？ (y/n): ").strip().lower()
        initial_ai_params = None
        if load_prev_params == 'y':
            initial_ai_params = load_ai_parameters(AI_PARAMS_FILENAME)
            if initial_ai_params is None:
                print("既存のパラメータを読み込めませんでした。ランダムな初期集団で学習を開始します。")

        trainer = GeneticAlgorithmTrainer(
            num_population=NUM_POPULATION,
            generations=GENERATIONS,
            mutation_rate=MUTATION_RATE,
            minimax_depth=MINIMAX_DEPTH,
            initial_params=initial_ai_params # ここで初期パラメータを渡す
        )
        
        print(f"学習を開始します。個体数: {NUM_POPULATION}, 世代数: {GENERATIONS}, 探索深さ: {MINIMAX_DEPTH}")
        best_ai = trainer.train()

        if best_ai:
            save_ai_parameters(best_ai.parameters, AI_PARAMS_FILENAME)
            print("学習済みの最強AIのパラメータを保存しました。")

    elif MODE == 'play':
        # 対戦設定
        PLAY_DEPTH = 5 # 対戦時のAIの探索深さ (学習時より深くても良い)

        loaded_params = load_ai_parameters(AI_PARAMS_FILENAME)

        if loaded_params:
            ai_player = OthelloAI(loaded_params, id="LearnedAI")
            print(f"学習済みAI ({ai_player.id}) のパラメータを読み込みました。")
            print(f"対戦時のAI探索深さ: {PLAY_DEPTH}")

            game = OthelloGame()
            
            player_choice = ""
            while player_choice not in ['b', 'w']:
                player_choice = input("あなたはどちらの石でプレイしますか？ (b: 黒, w: 白): ").strip().lower()

            human_player_id = 1 if player_choice == 'b' else 2
            ai_player_id = 3 - human_player_id

            current_player = 1
            
            print(f"\n--- 人間 ({'黒' if human_player_id == 1 else '白'}) vs AI ({'黒' if ai_player_id == 1 else '白'}) ---")
            
            pass_count = 0
            game_board = copy.deepcopy(game.board) # ゲームボードをコピーして進行

            while True:
                game.board = copy.deepcopy(game_board) # AIのインスタンスと同期
                game.current_player = current_player

                game.print_board()
                player_name = "黒" if current_player == 1 else "白"
                
                is_game_end, end_reason = game.check_game_end(game.board, current_player)
                if is_game_end:
                    print(f"ゲーム終了: {end_reason}")
                    break

                valid_moves = game.get_valid_moves(current_player)

                if not valid_moves:
                    print(f"プレイヤー{player_name} はパスしました。")
                    pass_count += 1
                    if pass_count >= 2:
                        print("連続パスでゲーム終了。")
                        break
                    current_player = 3 - current_player
                    continue
                else:
                    pass_count = 0

                if current_player == human_player_id:
                    print(f"あなたの番 ({player_name})。合法手: {valid_moves}")
                    move = None
                    while move not in valid_moves:
                        try:
                            r = int(input("行を入力してください (0-7): "))
                            c = int(input("列を入力してください (0-7): "))
                            if (r, c) in valid_moves:
                                move = (r, c)
                            else:
                                print("無効な手です。合法手の中から選択してください。")
                        except ValueError:
                            print("無効な入力です。数値を入力してください。")
                        except KeyboardInterrupt:
                            print("\nゲームを終了します。")
                            exit()
                else:
                    print(f"AI ({ai_player.id}) の番 ({player_name}) ...")
                    ai_start_time = time.time()
                    move = ai_player.get_best_move(game, current_player, PLAY_DEPTH)
                    ai_end_time = time.time()
                    print(f"AI思考時間: {ai_end_time - ai_start_time:.2f} 秒")

                    if move is None:
                        print("AIが有効な手を返しませんでした。ゲーム終了。")
                        break
                    r, c = move
                    print(f"AI が ({r}, {c}) に石を置きました。")
                    time.sleep(0.5)

                game_board = game.apply_move(r, c, current_player) # ボードを更新
                current_player = 3 - current_player
            
            game.board = game_board
            black_score, white_score = game.get_score()
            print(f"\n--- 最終スコア ---")
            print(f"黒の石の数: {black_score}")
            print(f"白の石の数: {white_score}")

            if black_score > white_score:
                print("黒の勝利！")
            elif white_score > black_score:
                print("白の勝利！")
            else:
                print("引き分け！")

        else:
            print("AIのパラメータが読み込めませんでした。学習を行ってください。")
            
    else:
        print("無効なモード選択です。'train' または 'play' を入力してください。")