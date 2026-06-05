export class CoachingModel {
    public coach: string;
    public captain: string;
    public strategy: string;
    public formation: string;
    public rating: number;

    constructor(data: {
        coach: string;
        captain: string;
        strategy: string;
        formation: string;
        rating: number;
    }) {
        this.coach = data.coach;
        this.captain = data.captain;
        this.strategy = data.strategy;
        this.formation = data.formation;
        this.rating = data.rating;
    }
}